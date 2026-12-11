/* task command: testc */
import puppeteer from 'puppeteer';
import chalk from 'chalk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SKIPPED_SCRIPTS = new Map([
  ['options.js', 'options page UI (tested via task testo)'],
  ['popup.js', 'thin UI event wiring'],
  ['sw/background.js', 'MV3 service worker bootstrap'],
  ['sw/error.js', 'logging/error helper'],
]);

function getAllScriptFiles(dir, baseDir = dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(getAllScriptFiles(fullPath, baseDir));
    } else if (entry.name.endsWith('.js')) {
      results.push(path.relative(baseDir, fullPath).replace(/\\/g, '/'));
    }
  }
  return results.sort();
}

function calcUsedBytes(entry) {
  let used = 0;
  for (const range of entry.ranges) {
    used += range.end - range.start;
  }
  return used;
}

(async () => {
  const extensionPath = path.resolve(__dirname, '../../ext');
  const scriptsDir = path.join(extensionPath, 'scripts');
  const allScripts = getAllScriptFiles(scriptsDir);

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
    ],
  });

  const page = await browser.newPage();
  await page.goto('chrome://newtab');
  await new Promise((r) => setTimeout(r, 2000));

  let extensionId = null;
  for (const t of browser.targets()) {
    const match = t.url().match(/chrome-extension:\/\/([a-z]{32})/);
    if (match) {
      extensionId = match[1];
      break;
    }
  }
  if (!extensionId) {
    console.error('Could not determine extension ID.');
    await browser.close();
    process.exit(2);
  }

  let resolveDone;
  const donePromise = new Promise((resolve) => {
    resolveDone = resolve;
  });

  await page.exposeFunction('onQUnitDone', (results) => {
    resolveDone(results);
  });

  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(window, 'QUnit', {
      configurable: true,
      set(qunitInstance) {
        this.__qunit__ = qunitInstance;
        qunitInstance.on('runEnd', (runResult) => {
          const counts = runResult.testCounts || {};
          window.onQUnitDone({
            status: runResult.status,
            passed: counts.passed ?? 0,
            failed: counts.failed ?? 0,
            total: counts.total ?? 0,
            runtime: runResult.runtime ?? 0,
          });
        });
      },
      get() {
        return this.__qunit__;
      },
    });
  });

  await page.coverage.startJSCoverage({ includeRawScriptCoverage: false });

  const testPage = `chrome-extension://${extensionId}/test/index.html`;
  await page.goto(testPage);

  let exitCode = 0;
  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error('Waiting failed: 60000ms exceeded')),
        60000
      )
    );
    const result = await Promise.race([donePromise, timeoutPromise]);
    const jsCoverage = await page.coverage.stopJSCoverage();

    const coverageByScript = new Map();
    const prefix = `chrome-extension://${extensionId}/scripts/`;
    for (const entry of jsCoverage) {
      if (!entry.url.startsWith(prefix)) continue;
      const relPath = entry.url.slice(prefix.length);
      const totalBytes = entry.text.length;
      const usedBytes = calcUsedBytes(entry);
      coverageByScript.set(relPath, { totalBytes, usedBytes });
    }

    console.log(chalk.bold('\nRetroTxt QUnit V8 Code Coverage (ext/scripts/)'));
    console.log('─'.repeat(58));

    let grandTotal = 0;
    let grandUsed = 0;

    for (const script of allScripts) {
      if (SKIPPED_SCRIPTS.has(script)) {
        console.log(
          `  ${script.padEnd(32)} ${chalk.gray('  skip')}  (${SKIPPED_SCRIPTS.get(script)})`
        );
        continue;
      }
      const stats = coverageByScript.get(script);
      if (stats) {
        grandTotal += stats.totalBytes;
        grandUsed += stats.usedBytes;
        const pct =
          stats.totalBytes > 0
            ? ((stats.usedBytes / stats.totalBytes) * 100).toFixed(1)
            : '0.0';
        let color = chalk.red;
        if (Number(pct) >= 75) {
          color = chalk.green;
        } else if (Number(pct) >= 40) {
          color = chalk.yellow;
        }
        console.log(
          `  ${script.padEnd(32)} ${color(`${pct}%`.padStart(6))}  (${stats.usedBytes}/${stats.totalBytes} B)`
        );
      } else {
        const size = fs.statSync(path.join(scriptsDir, script)).size;
        grandTotal += size;
        console.log(
          `  ${script.padEnd(32)} ${chalk.gray('  0.0%')}  (not loaded, ${size} B)`
        );
      }
    }

    const overallPct =
      grandTotal > 0 ? ((grandUsed / grandTotal) * 100).toFixed(1) : '0.0';
    console.log('─'.repeat(58));
    console.log(
      chalk.bold(
        `  ${'TOTAL'.padEnd(32)} ${`${overallPct}%`.padStart(6)}  (${grandUsed}/${grandTotal} B)`
      )
    );
    console.log(
      `\nQUnit: ${result.status.toUpperCase()} — ${result.passed} passed, ${result.failed} failed, ${result.total} total (${result.runtime}ms)`
    );

    if (result.failed > 0) {
      exitCode = 1;
    }
  } catch (error) {
    console.error('Coverage run failed:', error.message);
    exitCode = 1;
  }

  await browser.close();
  process.exit(exitCode);
})();

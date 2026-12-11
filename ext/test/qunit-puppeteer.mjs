/* task command: test */
import puppeteer from 'puppeteer';
import chalk from 'chalk';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

(async () => {
  // init puppeteer
  const extensionPath = path.resolve(__dirname, '../../ext');
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
    ],
  });
  // create browser tab
  const page = await browser.newPage();
  await page.goto('chrome://newtab');
  await new Promise((r) => setTimeout(r, 2000));
  // load extension
  const targets = browser.targets();
  let extensionId = null;
  for (const t of targets) {
    const url = t.url();
    const match = url.match(/chrome-extension:\/\/([a-z]{32})/);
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
  // open test index page
  const testPage = `chrome-extension://${extensionId}/test/index.html`;
  console.log(chalk.bold(`Navigating to test page`), testPage);
  // expose a function to let the browser speak directly to the Node loggers
  await page.exposeFunction('onQUnitProgress', (data) => {
    const statusUpper = data.status.toUpperCase();
    let statusColor = chalk.yellow.bold(statusUpper);
    if (data.status === 'passed') {
      statusColor = chalk.green.bold(statusUpper);
    } else if (data.status === 'failed') {
      statusColor = chalk.red.bold(statusUpper);
    }
    console.log(
      ` Test "${data.title}" inside "${data.module}" -> ${statusColor}`
    );
    if (data.errors && data.errors.length > 0) {
      for (const err of data.errors) {
        console.log(chalk.red(`   -> ${err.message || err.actual}`));
      }
    }
  });

  let resolveDone;
  const donePromise = new Promise((resolve) => {
    resolveDone = resolve;
  });

  await page.exposeFunction('onQUnitDone', (results) => {
    resolveDone(results);
  });
  await page.goto(testPage);
  // inject native event hooks once the QUnit instance is ready
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(window, 'QUnit', {
      configurable: true,
      set(qunitInstance) {
        this.__qunit__ = qunitInstance;
        qunitInstance.on('testEnd', (testResult) => {
          window.onQUnitProgress({
            title: testResult.name,
            module: testResult.suiteName || 'Default Module',
            status: testResult.status,
            errors: (testResult.errors || []).map((e) => ({
              message: e.message,
              actual: String(e.actual),
            })),
          });
        });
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

  // reload page to guarantee bindings catch the execution early
  await page.goto(testPage);
  console.log('Waiting for QUnit tests to complete...');

  let exitCode = 0;
  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Waiting failed: 60000ms exceeded')), 60000)
    );
    const result = await Promise.race([donePromise, timeoutPromise]);
    console.log(
      `QUnit Results: ${result.status.toUpperCase()} — ${result.passed} passed, ${result.failed} failed, ${result.total} total, runtime: ${result.runtime}ms`
    );
    if (result.failed > 0) {
      exitCode = 1;
    }
  } catch (error) {
    console.error('Test execution failed:', error.message);
    exitCode = 1;
  }

  await browser.close();
  process.exit(exitCode);
})();

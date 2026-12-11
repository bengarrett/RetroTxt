/* task command: testo */
import puppeteer from 'puppeteer';
import chalk from 'chalk';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

(async () => {
  const extensionPath = path.resolve(__dirname, '../../ext');
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
    ],
  });

  const page = await browser.newPage();
  await page.goto('chrome://newtab');
  await new Promise((r) => setTimeout(r, 1500));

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

  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.coverage.startJSCoverage({ includeRawScriptCoverage: false });

  const optionsUrl = `chrome-extension://${extensionId}/html/options.html`;
  await page.goto(optionsUrl, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 500));

  const jsCoverage = await page.coverage.stopJSCoverage();

  const domChecks = await page.evaluate(() => ({
    title: document.title,
    inputs: document.querySelectorAll('input').length,
    sections: document.querySelectorAll('section').length,
  }));

  let optionsCoverage = null;
  for (const entry of jsCoverage) {
    if (entry.url.endsWith('/scripts/options.js')) {
      let used = 0;
      for (const r of entry.ranges) used += r.end - r.start;
      optionsCoverage = {
        used,
        total: entry.text.length,
        pct: ((used / entry.text.length) * 100).toFixed(1),
      };
    }
  }

  console.log(chalk.bold('RetroTxt Options Page Smoke Test'));
  console.log('─'.repeat(42));
  console.log(`  URL:            ${optionsUrl}`);
  console.log(`  Title:          ${domChecks.title}`);
  console.log(`  Inputs:         ${domChecks.inputs}`);
  console.log(`  Sections:       ${domChecks.sections}`);
  if (optionsCoverage) {
    console.log(
      `  options.js cov: ${optionsCoverage.pct}% (${optionsCoverage.used}/${optionsCoverage.total} B)`
    );
  }
  console.log(`  Page errors:    ${pageErrors.length}`);
  console.log(`  Console errors: ${consoleErrors.length}`);

  for (const err of pageErrors) console.error(chalk.red(`  [pageerror] ${err}`));
  for (const err of consoleErrors)
    console.error(chalk.yellow(`  [console.error] ${err}`));

  const passed =
    pageErrors.length === 0 &&
    domChecks.inputs > 0 &&
    optionsCoverage !== null;

  console.log(
    passed
      ? chalk.green.bold('\nOptions smoke test PASSED')
      : chalk.red.bold('\nOptions smoke test FAILED')
  );

  await browser.close();
  process.exit(passed ? 0 : 1);
})();

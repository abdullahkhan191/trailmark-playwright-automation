// Records tests with Playwright Codegen (the recorder behind "npm run codegen").
// The user interactions are performed by this script while the recorder writes
// the test. Needs the application running:  node agents/codegen-session.js
const path = require('path');
const { chromium } = require('@playwright/test');

const BASE = 'http://localhost:3100';

const flows = {
  'codegen-search': async (page, pause) => {
    await page.goto(`${BASE}/`); await pause();
    await page.getByRole('link', { name: 'Shop', exact: true }).first().click(); await pause();
    await page.locator('#productGrid .product-card').first().waitFor();
    await page.getByRole('searchbox', { name: 'Search' }).click(); await pause();
    await page.getByRole('searchbox', { name: 'Search' }).fill('tent'); await pause();
    await page.getByRole('button', { name: 'Apply' }).click(); await pause();
    await page.getByRole('link', { name: 'Basecamp Two Tent' }).last().click(); await pause();
    await page.getByRole('link', { name: 'Back to shop' }).click(); await pause();
  },
  'codegen-login-cart': async (page, pause) => {
    await page.goto(`${BASE}/login`); await pause();
    await page.getByLabel('Email address').fill('customer@trailmark.test'); await pause();
    await page.getByLabel('Password').fill('Customer@123'); await pause();
    await page.getByRole('button', { name: 'Log in' }).click(); await pause();
    await page.getByRole('link', { name: 'Shop', exact: true }).first().click(); await pause();
    const card = page.getByRole('article').filter({ hasText: 'Summit Daypack 28L' });
    await card.getByRole('button', { name: 'Add to cart' }).click(); await pause();
    await page.getByRole('link', { name: /^Cart/ }).click(); await pause();
  },
  'codegen-feedback': async (page, pause) => {
    await page.goto(`${BASE}/feedback`); await pause();
    await page.getByLabel('Email address').fill('visitor@example.com'); await pause();
    await page.getByLabel('Rating').selectOption('4'); await pause();
    await page.getByLabel('Your feedback').fill('Easy to find what I needed.'); await pause();
    await page.getByRole('button', { name: 'Send feedback' }).click(); await pause();
  }
};

(async () => {
  for (const [name, flow] of Object.entries(flows)) {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    await context.request.post(`${BASE}/__test__/reset`);
    await context._showRecorder({
      language: 'playwright-test',
      mode: 'recording',
      handleSIGINT: false,
      outputFile: path.resolve(`tests/generated/${name}.spec.js`)
    });
    const page = await context.newPage();
    await flow(page, () => page.waitForTimeout(700)); // lets the recorder write each step
    await context.close();
    await browser.close();
  }
})();

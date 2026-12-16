// Recorded with Playwright Codegen. Edited after recording: the test name, the
// project fixtures (fresh data before the test) and the closing assertion.
const { test, expect } = require('../../fixtures/test-fixtures');

test('CODEGEN-01 search for a tent and open it', async ({ page }) => {
  await page.goto('http://localhost:3100/');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Shop' }).click();
  await page.getByRole('searchbox', { name: 'Search' }).click();
  await page.getByRole('searchbox', { name: 'Search' }).fill('tent');
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.getByRole('link', { name: 'Basecamp Two Tent' }).click();
  await page.getByRole('link', { name: '← Back to shop' }).click();
  await expect(page).toHaveURL(/\/shop$/);
});

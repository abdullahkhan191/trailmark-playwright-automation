// Recorded with Playwright Codegen. Edited after recording: the test name, the
// project fixtures (fresh data before the test) and the closing assertion.
const { test, expect } = require('../../fixtures/test-fixtures');

test('CODEGEN-02 log in and add a product to the cart', async ({ page }) => {
  await page.goto('http://localhost:3100/login');
  await page.getByRole('textbox', { name: 'Email address' }).fill('customer@trailmark.test');
  await page.getByRole('textbox', { name: 'Password' }).fill('Customer@123');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Shop' }).click();
  await page.getByRole('article').filter({ hasText: 'Summit Daypack 28L' }).getByRole('button').click();
  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(page.getByRole('row').filter({ hasText: 'Summit Daypack 28L' })).toBeVisible();
});

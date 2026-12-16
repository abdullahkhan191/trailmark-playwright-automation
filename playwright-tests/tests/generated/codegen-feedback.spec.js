// Recorded with Playwright Codegen. Edited after recording: the test name, the
// project fixtures (fresh data before the test) and the closing assertion.
const { test, expect } = require('../../fixtures/test-fixtures');

test('CODEGEN-03 send feedback', async ({ page }) => {
  await page.goto('http://localhost:3100/feedback');
  await page.getByRole('textbox', { name: 'Email address' }).fill('visitor@example.com');
  await page.getByLabel('Rating').selectOption('4');
  await page.getByRole('textbox', { name: 'Your feedback' }).fill('Easy to find what I needed.');
  await page.getByRole('button', { name: 'Send feedback' }).click();
  await expect(page.getByRole('alert')).toHaveText('Thank you for your feedback.');
});

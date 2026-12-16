// Written by the Playwright Generator agent from specs/trailmark-visitor-plan.md
// spec: specs/trailmark-visitor-plan.md
// seed: tests/generated/seed.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Feedback form', () => {
  test('GEN-02 valid feedback shows a thank you message', async ({ page }) => {
    // 1. Open the feedback page
    await page.goto('/feedback');
    // 2. Enter the email address
    await page.locator('#email').fill('visitor@example.com');
    // 3. Choose rating 5
    await page.locator('#rating').selectOption('5');
    // 4. Write the feedback message
    await page.locator('#message').fill('Great gear and quick delivery.');
    // 5. Send the feedback
    await page.locator('form[action="/feedback"] button').click();
    // Expect the thank you message
    await expect(page.getByText('Thank you for your feedback.')).toBeVisible();
  });
});

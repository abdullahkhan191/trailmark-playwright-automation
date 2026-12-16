// Written by the Playwright Generator agent from specs/trailmark-visitor-plan.md
// spec: specs/trailmark-visitor-plan.md
// seed: tests/generated/seed.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Feedback form', () => {
  test('GEN-01 empty feedback is rejected with three messages', async ({ page }) => {
    // 1. Open the feedback page
    await page.goto('/feedback');
    // 2. Send the empty form
    await page.getByRole('button', { name: 'Send feedback' }).click();
    // Expect the email message
    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
    // Expect the rating message
    await expect(page.getByText('Choose a rating.')).toBeVisible();
    // Expect the message length message
    await expect(page.getByText('Feedback must be at least 10')).toBeVisible();
  });
});

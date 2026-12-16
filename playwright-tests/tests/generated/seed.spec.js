// Seed test for the Playwright agents: fresh data, application open.
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Seed', () => {
  test('seed', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

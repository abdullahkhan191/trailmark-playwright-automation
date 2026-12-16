// Written by the Playwright Generator agent from specs/trailmark-visitor-plan.md
// spec: specs/trailmark-visitor-plan.md
// seed: tests/generated/seed.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Empty cart', () => {
  test('GEN-03 empty cart leads back to the shop', async ({ page }) => {
    // 1. Open the cart in a fresh session
    await page.goto('/cart');
    // Expect the empty message
    await expect(page.getByText('Your cart is empty.')).toBeVisible();
    // 2. Go to the shop
    await page.getByRole('link', { name: 'Go to the shop' }).click();
    // Expect the shop address
    await expect(page).toHaveURL(/\/shop$/);
  });
});

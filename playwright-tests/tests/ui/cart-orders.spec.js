const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Cart and order management', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loginAs, shopPage }) => {
    await loginAs('customer');
    await shopPage.goto();
  });

  test('CART-01 adds a product and updates the cart badge', { tag: '@smoke' }, async ({ shopPage, homePage }) => {
    await shopPage.addToCart('Ember Camp Lantern');
    await expect(homePage.cartCount).toHaveText('1');
    await expect(shopPage.toast).toBeVisible();
    await expect(shopPage.toast).toBeHidden();
  });

  test('CART-02 changes the quantity and recalculates the total', async ({ shopPage, cartPage }) => {
    await shopPage.addToCart('Ember Camp Lantern');
    await cartPage.goto();
    await cartPage.setQuantity('Ember Camp Lantern', 3);
    await expect(cartPage.total).toHaveText('$108.00');
  });

  test('CART-03 removes one line and clears the rest', async ({ shopPage, cartPage }) => {
    await shopPage.addToCart('Ember Camp Lantern');
    await shopPage.addToCart('Summit Daypack 28L');
    await cartPage.goto();
    await cartPage.remove('Ember Camp Lantern');
    await expect(cartPage.row('Ember Camp Lantern')).toHaveCount(0);
    await cartPage.clear();
    await expect(cartPage.emptyState).toBeVisible();
  });

  test('ORD-01 places an order and lists it under My orders', { tag: '@smoke' }, async ({ page, shopPage, cartPage, ordersPage }) => {
    await shopPage.addToCart('Summit Daypack 28L');
    await cartPage.goto();
    await cartPage.placeOrder();
    await page.waitForURL('**/orders');
    await expect(cartPage.alert).toContainText('Order placed! Total: $79.00');
    await expect(ordersPage.latest).toContainText('Summit Daypack 28L');
    await expect(ordersPage.latestStatus).toHaveText('Placed');
  });

  test('ORD-02 cancels an order and returns the stock', async ({ shopPage, cartPage, ordersPage, request }) => {
    await shopPage.addToCart('Summit Daypack 28L');
    await cartPage.goto();
    await cartPage.placeOrder();
    await ordersPage.cancelLatest();
    await expect(ordersPage.latestStatus).toHaveText('Cancelled');
    const body = await (await request.get('/api/v1/products?search=Summit')).json();
    expect(body.data[0].stock).toBe(8);
  });

  test('ORD-03 asks a visitor to log in before ordering', async ({ page, context, shopPage, cartPage }) => {
    await context.clearCookies();
    await shopPage.goto();
    await shopPage.addToCart('Summit Daypack 28L');
    await cartPage.goto();
    await cartPage.loginToOrder.click();
    await expect(page).toHaveURL(/\/login$/);
  });
});

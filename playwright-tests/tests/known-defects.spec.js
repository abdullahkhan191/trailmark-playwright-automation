// Defects found in the application. These tests assert the CORRECT behaviour,
// so they fail until the application is fixed. Run with: npm run test:defects
const { test, expect } = require('../fixtures/test-fixtures');

test.describe('Known defects', { tag: '@defect' }, () => {
  test('DEF-01 the cart refuses a negative quantity', async ({ request }) => {
    const body = await (await request.get('/api/v1/products?search=lantern')).json();
    const response = await request.post('/cart/add', { data: { productId: body.data[0]._id, quantity: -5 } });
    expect(response.status()).toBe(400);
  });

  test('DEF-02 PATCH applies the same name rule as POST', async ({ request, apiToken }) => {
    const headers = { Authorization: `Bearer ${await apiToken('admin')}` };
    const body = await (await request.get('/api/v1/products?limit=1')).json();
    const response = await request.patch(`/api/v1/products/${body.data[0]._id}`, { headers, data: { name: 'x' } });
    expect(response.status()).toBe(422);
  });

  test('DEF-03 a deleted product is removed from the cart', async ({ request, apiToken, shopPage, cartPage, homePage }) => {
    const headers = { Authorization: `Bearer ${await apiToken('admin')}` };
    await shopPage.goto();
    await shopPage.addToCart('Summit Daypack 28L');
    const body = await (await request.get('/api/v1/products?search=Summit')).json();
    await request.delete(`/api/v1/products/${body.data[0]._id}`, { headers });
    await cartPage.goto();
    await expect(homePage.cartCount).toHaveText('0');
    await expect(cartPage.row('Summit Daypack 28L')).toHaveCount(0);
  });
});

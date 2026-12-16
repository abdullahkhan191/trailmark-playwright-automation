// Network interception and API mocking with page.route().
const { test, expect } = require('../../fixtures/test-fixtures');
const mock = require('../../data/products-mock.json');

const PRODUCTS = /\/api\/v1\/products\?/;

test.describe('API mocking', { tag: ['@regression', '@mock'] }, () => {
  test('MOCK-01 successful response: shows the mocked records', async ({ page, shopPage }) => {
    await page.route(PRODUCTS, (route) => route.fulfill({ json: mock }));
    await page.goto('/shop');
    await expect(shopPage.cards).toHaveCount(2);
    await expect(shopPage.card('Mocked Trail Map').getByRole('button')).toBeDisabled();
  });

  test('MOCK-02 empty response: shows the no results message', async ({ page, shopPage }) => {
    await page.route(PRODUCTS, (route) =>
      route.fulfill({ json: { success: true, data: [], meta: { total: 0, page: 1, limit: 6, totalPages: 0 } } }));
    await page.goto('/shop');
    await expect(shopPage.emptyState).toBeVisible();
  });

  test('MOCK-03 500 server error: shows an error message', async ({ page, shopPage }) => {
    await page.route(PRODUCTS, (route) => route.fulfill({ status: 500, json: { success: false } }));
    await page.goto('/shop');
    await expect(shopPage.resultsLine).toContainText('Could not load products (HTTP 500)');
    await expect(shopPage.cards).toHaveCount(0);
  });

  test('MOCK-04 401 unauthorized: sends the visitor to the login page', async ({ page }) => {
    await page.route(PRODUCTS, (route) => route.fulfill({ status: 401, json: { success: false } }));
    await page.goto('/shop');
    await page.waitForURL('**/login');
  });

  test('MOCK-05 delayed response: shows the loading indicator', async ({ page, shopPage }) => {
    let release;
    const held = new Promise((resolve) => (release = resolve));
    await page.route(PRODUCTS, async (route) => {
      await held;
      await route.fulfill({ json: mock });
    });
    await page.goto('/shop');
    await expect(shopPage.resultsLine).toHaveText('Loading products...');
    release();
    await expect(shopPage.resultsLine).toHaveText('Showing 2 of 2 products');
  });

  test('MOCK-06 network failure: tells the user', async ({ page, shopPage }) => {
    await page.route(PRODUCTS, (route) => route.abort('failed'));
    await page.goto('/shop');
    await expect(shopPage.resultsLine).toContainText('Could not load products');
  });

  test('MOCK-07 changes a real response before the page sees it', async ({ page, shopPage }) => {
    await page.route(PRODUCTS, async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      body.data[0].name = 'Renamed On The Way';
      await route.fulfill({ response, json: body });
    });
    await page.goto('/shop');
    await expect(shopPage.cards.first()).toContainText('Renamed On The Way');
  });

  test('MOCK-08 third party weather service is replaced by a stub', async ({ page, homePage }) => {
    await page.route('https://api.open-meteo.com/**', (route) =>
      route.fulfill({ json: { current: { temperature_2m: 21.4, wind_speed_10m: 7, weather_code: 0 } } }));
    await homePage.goto();
    const answered = page.waitForResponse(/open-meteo/);
    await homePage.chooseCity('Skardu');
    await answered;
    await expect(homePage.weather).toContainText('21°C');
    await expect(homePage.weather).toContainText('Clear sky');
  });
});

const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Product search, filtering and navigation', { tag: '@regression' }, () => {
  test.beforeAll(async ({ request }) => {
    // Fail early with a clear message if the application is not healthy.
    const response = await request.get('/api/v1/products');
    expect(response.ok(), 'product API is up').toBeTruthy();
  });

  test.beforeEach(async ({ shopPage }) => {
    await shopPage.goto();
  });

  test.afterEach(async ({ page }, testInfo) => {
    // Evidence of the final state of each test in the HTML report.
    await testInfo.attach('final state', { body: await page.screenshot(), contentType: 'image/png' });
  });

  test.afterAll(async () => {
    console.log('Shop group finished');
  });

  test('SHOP-01 shows the first six of twelve products', { tag: '@smoke' }, async ({ shopPage }) => {
    await expect(shopPage.cards).toHaveCount(6);
    await expect(shopPage.resultsLine).toHaveText('Showing 6 of 12 products');
  });

  test('SHOP-02 searches with the Enter key', async ({ shopPage }) => {
    await shopPage.search.fill('tent');
    await shopPage.search.press('Enter');
    await expect(shopPage.cards).toHaveCount(1);
    await expect(shopPage.cards).toContainText('Basecamp Two Tent');
  });

  test('SHOP-03 filters by category', async ({ shopPage }) => {
    await shopPage.category.selectOption('Footwear');
    await expect(shopPage.cards).toHaveCount(2);
    await expect(shopPage.cards.locator('h3')).toContainText(['Ridge Trail Boots', 'Riverside Trail Sandals']);
  });

  test('SHOP-04 sorts by price, low to high', async ({ shopPage }) => {
    await shopPage.sort.selectOption('price-asc');
    await expect(shopPage.prices.first()).toHaveText('$18.00');
    const values = (await shopPage.prices.allTextContents()).map((t) => Number(t.replace('$', '')));
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });

  test('SHOP-05 moves between result pages', async ({ shopPage }) => {
    await expect(shopPage.previous).toBeDisabled();
    await shopPage.next.click();
    await expect(shopPage.pageInfo).toHaveText('Page 2 of 2');
    await expect(shopPage.next).toBeDisabled();
    await shopPage.previous.click();
    await expect(shopPage.pageInfo).toHaveText('Page 1 of 2');
  });

  test('SHOP-06 resets the filters', async ({ shopPage }) => {
    await shopPage.searchFor('flask');
    await expect(shopPage.cards).toHaveCount(1);
    await shopPage.reset.click();
    await expect(shopPage.search).toHaveValue('');
    await expect(shopPage.cards).toHaveCount(6);
  });

  test('SHOP-07 opens a product, then uses back, forward and reload', { tag: '@smoke' }, async ({ page, shopPage, productPage }) => {
    await shopPage.open('Ridge Trail Boots');
    await page.waitForURL(/\/products\/[a-f0-9]{24}$/);
    await expect.soft(productPage.name).toHaveText('Ridge Trail Boots');
    await expect.soft(productPage.price).toHaveText('$124.00');
    await expect.soft(productPage.stock).toHaveText('In stock: 5 left');

    await page.goBack();
    await expect(page).toHaveURL(/\/shop$/);
    await page.goForward();
    await expect(productPage.name).toBeVisible();
    await page.reload();
    await expect(productPage.addButton).toBeEnabled();
    await productPage.backLink.click();
    await expect(page).toHaveURL(/\/shop$/);
  });

  test('SHOP-08 disables a sold out product', async ({ shopPage }) => {
    await shopPage.searchFor('Sleep');
    await expect(shopPage.card('Weekend Sleep Kit').getByRole('button')).toBeDisabled();
    await expect(shopPage.card('Weekend Sleep Kit').getByRole('button')).toHaveText('Sold out');
  });
});

class ShopPage {
  constructor(page) {
    this.page = page;
    this.search = page.getByPlaceholder('Search products...');
    this.category = page.locator('#categorySelect');
    this.sort = page.locator('#sortSelect');
    this.apply = page.getByRole('button', { name: 'Apply' });
    this.reset = page.getByRole('button', { name: 'Reset filters' });
    this.resultsLine = page.locator('#resultsLine');
    this.cards = page.locator('#productGrid .product-card');
    // XPath: every price inside the product grid
    this.prices = page.locator('xpath=//div[@id="productGrid"]//span[contains(@class,"price")]');
    this.emptyState = page.locator('#emptyState');
    this.pageInfo = page.locator('#pageInfo');
    this.next = page.locator('#nextPage');
    this.previous = page.locator('#prevPage');
    this.toast = page.locator('#toast');
  }
  /** Opens the shop and waits until the product API has answered. */
  async goto() {
    const loaded = this.page.waitForResponse((r) => r.url().includes('/api/v1/products?'));
    await this.page.goto('/shop');
    await loaded;
  }
  card(name) { return this.cards.filter({ hasText: name }); }
  async searchFor(term) {
    await this.search.fill(term);
    const loaded = this.page.waitForResponse((r) => r.url().includes('/api/v1/products?'));
    await this.apply.click();
    await loaded;
  }
  async addToCart(name) {
    const added = this.page.waitForResponse('**/cart/add');
    await this.card(name).getByRole('button', { name: 'Add to cart' }).click();
    await added;
  }
  async open(name) { await this.card(name).getByRole('link', { name }).click(); }
}
module.exports = { ShopPage };

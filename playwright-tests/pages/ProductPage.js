class ProductPage {
  constructor(page) {
    this.page = page;
    this.name = page.locator('.product-detail h1');
    this.price = page.locator('.detail-price');
    this.stock = page.locator('.stock');
    this.addButton = page.locator('.product-detail button');
    this.backLink = page.getByRole('link', { name: 'Back to shop' });
  }
}
module.exports = { ProductPage };

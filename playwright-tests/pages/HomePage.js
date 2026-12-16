class HomePage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.shopLink = page.getByRole('link', { name: 'Shop the collection' });
    this.featured = page.locator('.product-card');
    this.city = page.locator('select#weatherCity');
    this.weather = page.locator('#weatherResult');
    this.menuButton = page.locator('#menuButton');
    this.navLinks = page.locator('#navLinks');
    this.cartCount = page.locator('#cartCount');
  }
  async goto() { await this.page.goto('/'); }
  async chooseCity(name) { await this.city.selectOption({ label: name }); }
}
module.exports = { HomePage };

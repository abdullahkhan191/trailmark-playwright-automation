class AdminPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Manage products' });
    this.filter = page.locator('#adminSearch');
    this.rows = page.locator('.admin-table tbody tr');
    this.message = page.locator('#adminMessage');
    this.total = page.locator('#productTotal');
    this.addLink = page.getByRole('link', { name: '+ Add product' });
    this.save = page.getByRole('button', { name: 'Save product' });
    this.formErrors = page.locator('#formErrors');
    this.alert = page.getByRole('alert');
  }
  async goto() { await this.page.goto('/admin/products'); }
  row(name) { return this.rows.filter({ hasText: name }); }
  async fillForm({ name, category, price, stock }) {
    if (name !== undefined) await this.page.locator('#name').fill(name);
    if (category !== undefined) await this.page.locator('#category').selectOption(category);
    if (price !== undefined) await this.page.locator('#price').fill(String(price));
    if (stock !== undefined) await this.page.locator('#stock').fill(String(stock));
    await this.save.click();
  }
}
module.exports = { AdminPage };

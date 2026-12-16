class CartPage {
  constructor(page) {
    this.page = page;
    this.rows = page.locator('.cart-table tbody tr');
    this.total = page.locator('.cart-total strong');
    this.alert = page.getByRole('alert');
    this.emptyState = page.getByText('Your cart is empty.');
    this.placeOrderButton = page.getByRole('button', { name: 'Place order' });
    this.clearButton = page.getByRole('button', { name: 'Clear cart' });
    this.loginToOrder = page.getByRole('link', { name: 'Log in to place your order' });
  }
  async goto() { await this.page.goto('/cart'); }
  row(name) { return this.rows.filter({ hasText: name }); }
  quantity(name) { return this.row(name).getByRole('spinbutton'); }
  async setQuantity(name, value) {
    await this.quantity(name).fill(String(value));
    await this.row(name).getByRole('button', { name: 'Update' }).click();
  }
  async remove(name) { await this.row(name).getByRole('button', { name: 'Remove' }).click(); }
  async clear() { await this.clearButton.click(); }
  async placeOrder() { await this.placeOrderButton.click(); }
}
module.exports = { CartPage };

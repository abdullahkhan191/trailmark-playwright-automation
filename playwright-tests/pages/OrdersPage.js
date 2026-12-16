class OrdersPage {
  constructor(page) {
    this.page = page;
    this.orders = page.locator('.order-card');
    this.latest = this.orders.first();
    this.latestStatus = this.latest.locator('.status-pill');
  }
  async goto() { await this.page.goto('/orders'); }
  async cancelLatest() { await this.latest.getByRole('button', { name: 'Cancel order' }).click(); }
}
module.exports = { OrdersPage };

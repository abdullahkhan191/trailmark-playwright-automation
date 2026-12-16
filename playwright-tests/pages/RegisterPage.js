class RegisterPage {
  constructor(page) {
    this.page = page;
    this.submit = page.getByRole('button', { name: 'Create account' });
  }
  async goto() { await this.page.goto('/register'); }
  field(name) { return this.page.locator(`#${name}`); }
  error(name) { return this.page.locator(`[data-error-for="${name}"]`); }
  async fill(data) {
    for (const [name, value] of Object.entries(data)) await this.field(name).fill(value);
  }
}
module.exports = { RegisterPage };

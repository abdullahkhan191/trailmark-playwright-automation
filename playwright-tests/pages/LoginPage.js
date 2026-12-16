class LoginPage {
  constructor(page) {
    this.page = page;
    this.email = page.getByLabel('Email address');
    this.password = page.getByLabel('Password');
    // XPath locator
    this.submit = page.locator('xpath=//form[@action="/login"]//button[@type="submit"]');
    this.alert = page.getByRole('alert');
    this.logoutButton = page.getByRole('button', { name: 'Log out' });
    this.userName = page.locator('.nav-user');
  }
  async goto() { await this.page.goto('/login'); }
  async login(email, password) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
  async logout() { await this.logoutButton.click(); }
}
module.exports = { LoginPage };

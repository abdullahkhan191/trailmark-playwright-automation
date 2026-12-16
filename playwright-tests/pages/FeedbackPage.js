class FeedbackPage {
  constructor(page) {
    this.page = page;
    this.email = page.getByLabel('Email address');
    this.rating = page.getByLabel('Rating');
    this.message = page.getByLabel('Your feedback');
    this.send = page.getByRole('button', { name: 'Send feedback' });
    this.alert = page.getByRole('alert');
  }
  async goto() { await this.page.goto('/feedback'); }
  error(name) { return this.page.locator(`[data-error-for="${name}"]`); }
  async submit({ email, rating, message }) {
    await this.email.fill(email);
    if (rating) await this.rating.selectOption(rating);
    await this.message.fill(message);
    await this.send.click();
  }
}
module.exports = { FeedbackPage };

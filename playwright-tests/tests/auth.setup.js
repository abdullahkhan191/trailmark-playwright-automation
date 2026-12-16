// Logs in once per role and saves the session, so specs can start already logged in.
const { test: setup, expect } = require('@playwright/test');
const accounts = require('../fixtures/accounts');

for (const role of ['customer', 'admin']) {
  setup(`AUTH-SETUP save the ${role} session`, async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email address').fill(accounts[role].email);
    await page.getByLabel('Password').fill(accounts[role].password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.locator('.nav-user')).toContainText(accounts[role].name);
    await page.context().storageState({ path: `.auth/${role}.json` });
  });
}

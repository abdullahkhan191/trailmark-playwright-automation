const { test, expect, accounts } = require('../../fixtures/test-fixtures');

test.describe('Registration and login', { tag: '@regression' }, () => {
  test('AUTH-01 creates a new account and logs in with it', { tag: '@smoke' }, async ({ page, registerPage, loginPage }) => {
    const email = `ayesha${Date.now()}@example.com`;
    await registerPage.goto();
    await registerPage.fill({ name: 'Ayesha Noor', email, password: 'Trail@1234', confirm: 'Trail@1234' });
    // Typing key by key shows the automatic phone formatting.
    await registerPage.field('phone').pressSequentially('03001234567');
    await expect(registerPage.field('phone')).toHaveValue('0300-1234567');
    await registerPage.submit.click();

    await page.waitForURL('**/login');
    await expect(loginPage.alert).toContainText('Account created');
    await loginPage.login(email, 'Trail@1234');
    await expect(loginPage.userName).toContainText('Ayesha Noor');
  });

  test('AUTH-02 logs out and blocks the orders page afterwards', { tag: '@smoke' }, async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(accounts.customer.email, accounts.customer.password);
    await loginPage.logout();
    await expect(loginPage.logoutButton).toBeHidden();
    await page.goto('/orders');
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.alert).toHaveText('Please log in first.');
  });

  test('AUTH-03 rejects a wrong password', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(accounts.customer.email, 'Wrong@123');
    await expect(loginPage.alert).toHaveText('Invalid email or password.');
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe('Saved sessions (storageState)', { tag: '@regression' }, () => {
  test.describe('as customer', () => {
    test.use({ storageState: '.auth/customer.json' });

    test.beforeEach(async ({ loginAs }) => {
      // The data reset also ends old sessions, so the session is renewed here.
      await loginAs('customer');
    });

    test('AUTH-04 opens My orders without typing a password', async ({ page }) => {
      await page.goto('/orders');
      await expect(page.getByRole('heading', { name: 'My orders' })).toBeVisible();
    });

    test('AUTH-05 refuses the admin area with 403', async ({ page }) => {
      const response = await page.goto('/admin/products');
      expect(response.status()).toBe(403);
      await expect(page.getByText('You do not have permission')).toBeVisible();
    });
  });

  test('AUTH-06 admin session opens the admin area', async ({ loginAs, adminPage }) => {
    await loginAs('admin');
    await adminPage.goto();
    await expect(adminPage.heading).toBeVisible();
  });
});

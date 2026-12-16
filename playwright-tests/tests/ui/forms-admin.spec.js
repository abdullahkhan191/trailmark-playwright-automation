const { test, expect, accounts } = require('../../fixtures/test-fixtures');

test.describe('Form validation', { tag: '@regression' }, () => {
  test('FORM-01 shows an error for every empty registration field', async ({ page, registerPage }) => {
    await registerPage.goto();
    await registerPage.submit.click();
    for (const field of ['name', 'email', 'phone', 'password']) {
      await expect(registerPage.error(field)).not.toBeEmpty();
    }
    await expect(page).toHaveURL(/\/register$/);
  });

  test('FORM-02 validates a field when it loses focus', async ({ page, registerPage }) => {
    await registerPage.goto();
    await registerPage.field('email').fill('wrong@address');
    await page.keyboard.press('Tab');
    await expect(registerPage.error('email')).toHaveText('Enter a valid email address.');
    await expect(registerPage.field('email')).toHaveClass(/is-invalid/);
    await registerPage.field('email').fill('right@address.com');
    await registerPage.field('email').blur();
    await expect(registerPage.error('email')).toBeEmpty();
  });

  test('FORM-03 refuses an email that is already registered', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.fill({ name: 'Copy User', email: accounts.customer.email, phone: '0300-1234567', password: 'Trail@1234', confirm: 'Trail@1234' });
    await registerPage.submit.click();
    await expect(registerPage.error('email')).toHaveText('An account with this email already exists.');
  });
});

test.describe('Admin product management', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loginAs, adminPage }) => {
    await loginAs('admin');
    await adminPage.goto();
  });

  test('ADM-01 adds a product', { tag: '@smoke' }, async ({ adminPage }) => {
    await adminPage.addLink.click();
    await adminPage.fillForm({ name: 'Canyon Headlamp', category: 'Camp', price: 27, stock: 6 });
    await expect(adminPage.alert).toContainText('"Canyon Headlamp" was added.');
    await expect(adminPage.row('Canyon Headlamp')).toContainText('$27.00');
  });

  test('ADM-02 edits a product', async ({ adminPage }) => {
    await adminPage.row('Trail Bottle 750ml').getByRole('link', { name: 'Edit' }).click();
    await adminPage.fillForm({ price: 25 });
    await expect(adminPage.row('Trail Bottle 750ml')).toContainText('$25.00');
  });

  test('ADM-03 deletes a product after accepting the dialog', async ({ page, adminPage }) => {
    let question = '';
    page.once('dialog', async (dialog) => {
      question = dialog.message();
      await dialog.accept();
    });
    await adminPage.row('Pocket Camp Light').getByRole('button', { name: 'Delete' }).click();
    await expect(adminPage.message).toContainText('was deleted');
    await expect(adminPage.total).toHaveText('11');
    expect(question).toContain('Delete "Pocket Camp Light"?');
  });

  test('ADM-04 filters the table while typing', async ({ adminPage }) => {
    await adminPage.filter.pressSequentially('footwear');
    await expect(adminPage.rows.filter({ visible: true })).toHaveCount(2);
  });

  test('ADM-05 refuses a product with no price', async ({ page, adminPage }) => {
    await adminPage.addLink.click();
    await page.locator('#name').fill('No Price Item');
    await adminPage.save.click();
    await expect(adminPage.formErrors).toContainText('Price must be a positive number.');
  });
});

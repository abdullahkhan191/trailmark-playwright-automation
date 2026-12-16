// Data driven tests: a JSON file, two CSV files and a JavaScript array.
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const { test, expect, accounts } = require('../../fixtures/test-fixtures');
const loginData = require('../../data/login.json');
const reservations = require('../../data/reservation');

const readCsv = (file) =>
  parse(fs.readFileSync(path.join(__dirname, '../../data', file)), { columns: true, skip_empty_lines: true });

test.describe('Data driven: login (JSON)', { tag: '@regression' }, () => {
  for (const row of loginData) {
    test(`${row.id} ${row.case}`, async ({ page, loginPage }) => {
      const account = row.role ? accounts[row.role] : row;
      await loginPage.goto();
      await loginPage.login(account.email, account.password);
      if (row.invalid) {
        const input = row.invalid === 'email' ? loginPage.email : loginPage.password;
        expect(await input.evaluate((el) => el.validity.valueMissing)).toBe(true);
        await expect(page).toHaveURL(/\/login$/);
      } else {
        await expect(loginPage.alert).toContainText(row.expect);
      }
    });
  }
});

test.describe('Data driven: search (CSV)', { tag: '@regression' }, () => {
  for (const row of readCsv('search.csv')) {
    test(`${row.id} search "${row.term}" - ${row.kind}`, async ({ shopPage }) => {
      await shopPage.goto();
      await shopPage.searchFor(row.term);
      await expect(shopPage.resultsLine).toContainText(`of ${row.total} products`);
      if (Number(row.total) > 0) await expect(shopPage.card(row.expected)).toBeVisible();
      else await expect(shopPage.emptyState).toBeVisible();
    });
  }
});

test.describe('Data driven: reservation quantity (array)', { tag: '@regression' }, () => {
  for (const row of reservations) {
    test(`${row.id} quantity ${row.quantity} is ${row.ok ? 'accepted' : 'refused'}`, async ({ shopPage, cartPage }) => {
      await shopPage.goto();
      await shopPage.searchFor('tent');
      await shopPage.addToCart('Basecamp Two Tent');
      await cartPage.goto();
      await cartPage.setQuantity('Basecamp Two Tent', row.quantity);
      await expect(cartPage.alert).toHaveText(row.message);
      await expect(cartPage.quantity('Basecamp Two Tent')).toHaveValue(row.ok ? row.quantity : '1');
    });
  }
});

test.describe('Data driven: feedback (CSV)', { tag: '@regression' }, () => {
  for (const row of readCsv('feedback.csv')) {
    test(`${row.id} ${row.error ? `rejects: ${row.error}` : 'accepts valid feedback'}`, async ({ feedbackPage }) => {
      await feedbackPage.goto();
      await feedbackPage.submit(row);
      if (row.error) await expect(feedbackPage.error(row.field)).toHaveText(row.error);
      else await expect(feedbackPage.alert).toHaveText('Thank you for your feedback.');
    });
  }
});

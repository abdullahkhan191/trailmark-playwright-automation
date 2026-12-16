// Custom fixtures. Specs import { test, expect } from here.
const base = require('@playwright/test');
const accounts = require('./accounts');
const { HomePage } = require('../pages/HomePage');
const { LoginPage } = require('../pages/LoginPage');
const { RegisterPage } = require('../pages/RegisterPage');
const { ShopPage } = require('../pages/ShopPage');
const { ProductPage } = require('../pages/ProductPage');
const { CartPage } = require('../pages/CartPage');
const { OrdersPage } = require('../pages/OrdersPage');
const { FeedbackPage } = require('../pages/FeedbackPage');
const { AdminPage } = require('../pages/AdminPage');

const pageObject = (PageClass) => async ({ page }, use) => use(new PageClass(page));

exports.test = base.test.extend({
  // WebKit on Windows rejects the certificate of code.jquery.com, so Node downloads
  // that file (still checking the certificate) and hands it to the browser.
  page: async ({ page, browserName }, use) => {
    if (browserName === 'webkit' && process.platform === 'win32') {
      await page.route('https://code.jquery.com/**', async (route) =>
        route.fulfill({ response: await route.fetch() }));
    }
    await use(page);
  },

  // Runs for every test without being asked: fresh seed data.
  freshData: [async ({ request }, use) => {
    const response = await request.post('/__test__/reset');
    base.expect(response.ok()).toBeTruthy();
    await use();
  }, { auto: true }],

  homePage: pageObject(HomePage),
  loginPage: pageObject(LoginPage),
  registerPage: pageObject(RegisterPage),
  shopPage: pageObject(ShopPage),
  productPage: pageObject(ProductPage),
  cartPage: pageObject(CartPage),
  ordersPage: pageObject(OrdersPage),
  feedbackPage: pageObject(FeedbackPage),
  adminPage: pageObject(AdminPage),

  // Logs the current page's context in through the website form (programmatic login).
  loginAs: async ({ page, freshData }, use) => {
    await use(async (role) => {
      const { email, password } = accounts[role];
      const response = await page.request.post('/login', { form: { email, password } });
      base.expect(response.ok()).toBeTruthy();
    });
  },

  // A JWT for the REST API.
  apiToken: async ({ request, freshData }, use) => {
    await use(async (role) => {
      const { email, password } = accounts[role];
      const response = await request.post('/api/v1/auth/login', { data: { email, password } });
      base.expect(response.status()).toBe(200);
      return (await response.json()).data.token;
    });
  }
});
exports.expect = base.expect;
exports.accounts = accounts;

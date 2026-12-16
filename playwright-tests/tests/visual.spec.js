// Visual regression with toHaveScreenshot().
//   npm run visual:update   saves new baselines
//   npm run visual:defect   makes a small style change on purpose, to show a failure
const { test, expect } = require('./../fixtures/test-fixtures');

const PAGES = [
  { id: 'VIS-01', name: 'home', path: '/' },
  { id: 'VIS-02', name: 'about', path: '/about' },
  { id: 'VIS-03', name: 'shop', path: '/shop' },
  { id: 'VIS-04', name: 'login', path: '/login' }
];

test.describe('Visual regression', { tag: '@visual' }, () => {
  for (const { id, name, path } of PAGES) {
    test(`${id} ${name} page matches its baseline`, async ({ page }) => {
      await page.goto(path);
      if (name === 'shop') await expect(page.locator('#resultsLine')).toContainText('of 12');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() =>
        [...document.images]
          .filter((img) => img.getBoundingClientRect().top < window.innerHeight)
          .every((img) => img.complete && img.naturalWidth > 0));
      if (process.env.VISUAL_DEFECT) {
        await page.locator('.site-header').evaluate((el) => (el.style.backgroundColor = '#ffd54a'));
      }
      // The visit counter changes on every run, so it is masked.
      await expect(page).toHaveScreenshot(`${name}.png`, { mask: [page.locator('.visits')] });
    });
  }
});

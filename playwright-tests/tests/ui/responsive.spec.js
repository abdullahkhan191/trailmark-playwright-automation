// Responsive design: the same checks at three widths, and on real device profiles
// (the mobile-chrome and mobile-safari projects).
const { test, expect } = require('../../fixtures/test-fixtures');

const sizes = [
  { id: 'RESP-01', name: 'phone', width: 375, height: 812, menu: true },
  { id: 'RESP-02', name: 'tablet', width: 768, height: 1024, menu: true },
  { id: 'RESP-03', name: 'desktop', width: 1366, height: 768, menu: false }
];

test.describe('Responsive layout', { tag: '@regression' }, () => {
  for (const size of sizes) {
    test(`${size.id} navigation and width on a ${size.name} screen`, async ({ page, homePage }, testInfo) => {
      await page.setViewportSize({ width: size.width, height: size.height });
      await homePage.goto();
      const isMenu = await homePage.menuButton.isVisible();
      if (isMenu) {
        await expect(homePage.navLinks).toBeHidden();
        await homePage.menuButton.click();
        await expect(homePage.menuButton).toHaveAttribute('aria-expanded', 'true');
      }
      await expect(homePage.navLinks).toBeVisible();
      // Real phones keep their own width, so the menu expectation is checked on desktop profiles only.
      if (!testInfo.project.name.startsWith('mobile')) expect(isMenu).toBe(size.menu);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, 'no sideways scrolling').toBeLessThanOrEqual(1);
      await testInfo.attach(`${size.name}`, { body: await page.screenshot(), contentType: 'image/png' });
    });
  }
});

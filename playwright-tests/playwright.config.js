// @ts-check
// One configuration for local runs and CI. BASE_URL can point the same tests
// at another environment:  $env:BASE_URL = 'http://127.0.0.1:3100'
const fs = require('fs');
const { defineConfig, devices } = require('@playwright/test');

// Windows: Playwright's Firefox does not start from a user folder with a space in its
// name ("side-by-side configuration is incorrect"). A copy in a plain path does.
const FIREFOX_COPY = 'C:\\Users\\Public\\pw-firefox\\firefox.exe';
const firefoxPath = process.env.FIREFOX_PATH || (fs.existsSync(FIREFOX_COPY) ? FIREFOX_COPY : undefined);

const BASE_URL = process.env.BASE_URL || 'http://localhost:3100';
const CI = !!process.env.CI;

// UI specs run in every browser; API and visual specs run once.
const UI_SPECS = /tests[\\/](ui|generated)[\\/].*\.spec\.js/;

module.exports = defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  // All tests share one database that they reset, so they run one at a time.
  workers: 1,
  fullyParallel: false,
  forbidOnly: CI,
  retries: CI ? 2 : 1,
  timeout: 30_000,
  expect: {
    timeout: 7_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.001, animations: 'disabled' }
  },
  snapshotPathTemplate: '{testDir}/__snapshots__/{platform}/{arg}{ext}',
  reporter: [
    ['list'],
    // Shows failures as annotations on the GitHub Actions run.
    ...(CI ? [['github']] : []),
    ['html', { outputFolder: process.env.HTML_REPORT || 'playwright-report', open: 'never' }],
    ['json', { outputFile: process.env.JSON_REPORT || 'test-results/results.json' }]
  ],
  use: {
    baseURL: BASE_URL,
    screenshot: 'only-on-failure',
    video: process.env.VIDEO ? 'on' : 'retain-on-failure',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.js/ },
    { name: 'chromium', testMatch: UI_SPECS, use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
    { name: 'firefox', testMatch: UI_SPECS, use: { ...devices['Desktop Firefox'], launchOptions: { executablePath: firefoxPath } }, dependencies: ['setup'] },
    { name: 'webkit', testMatch: UI_SPECS, use: { ...devices['Desktop Safari'] }, dependencies: ['setup'] },
    { name: 'mobile-chrome', testMatch: /responsive\.spec\.js/, use: { ...devices['Pixel 7'] } },
    { name: 'mobile-safari', testMatch: /responsive\.spec\.js/, use: { ...devices['iPhone 14'] } },
    { name: 'api', testMatch: /tests[\\/]api[\\/].*\.spec\.js/ },
    { name: 'visual', testMatch: /visual\.spec\.js/, use: { ...devices['Desktop Chrome'] } },
    // Fails on purpose until the application is fixed: npm run test:defects
    { name: 'defects', testMatch: /known-defects\.spec\.js/ }
  ],
  webServer: {
    command: 'node test-server.js',
    cwd: '../app',
    url: `${BASE_URL}/about`,
    reuseExistingServer: !CI,
    timeout: 600_000
  }
});

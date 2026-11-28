import { defineConfig, devices } from '@playwright/test';

// Not astro dev's 4321: a dev server left running there must never stand in for the production build.
const PORT = 4329;
// Set BASE_URL to test a deployed site instead (CI's post-deploy smoke job: only tests tagged @live).
const BASE_URL = process.env.BASE_URL;
const CI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  // A test that only passes on retry is a bug to fix, not noise to hide. The live smoke job is exempt:
  // the CDN can be slow right after a deploy.
  failOnFlakyTests: CI && !BASE_URL,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL ?? `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    // WebKit, as on every iPhone: taps don't focus buttons or links there, unlike Chromium.
    { name: 'iphone', use: { ...devices['iPhone 13'] } },
  ],
  // Tests run against the production build, not the dev server.
  webServer: BASE_URL
    ? undefined
    : {
        command: `npx astro preview --port ${PORT} --ignore-lock`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !CI,
      },
});

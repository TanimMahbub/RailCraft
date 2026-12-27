import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4173', viewport: { width: 1000, height: 700 } },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1000, height: 700 } } },
    // This machine may only have Chromium. CI installs and runs all three.
    ...(process.env.CI
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1000, height: 700 } } },
          { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1000, height: 700 } } },
        ]
      : []),
  ],
  webServer: {
    command: 'npx vite tests/pages --port 4173 --strictPort',
    url: 'http://localhost:4173/core.html',
    reuseExistingServer: !process.env.CI,
  },
});

import { defineConfig, devices } from '@playwright/test';

const viewport = { width: 1000, height: 700 };

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4173/tests/pages/' },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport,
        // Set CHROMIUM_PATH to use a Chromium that Playwright did not install itself.
        launchOptions: { executablePath: process.env.CHROMIUM_PATH },
      },
    },
    // This machine may only have Chromium. CI installs and runs all three.
    ...(process.env.CI
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport } },
          { name: 'webkit', use: { ...devices['Desktop Safari'], viewport } },
        ]
      : []),
  ],
  // Both servers read built files, so run `npm run build:site` first.
  webServer: [
    {
      command: 'npx vite --config tests/pages/vite.config.ts --port 4173 --strictPort',
      url: 'http://localhost:4173/tests/pages/core.html',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npx vite preview site --port 4174 --strictPort',
      url: 'http://localhost:4174/',
      reuseExistingServer: !process.env.CI,
    },
  ],
});

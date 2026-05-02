import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 3, // Reduce from 30 to avoid overwhelming server
  timeout: 30000, // 30s per test
  expect: {
    timeout: 5000, // 5s for assertions
  },
  
  use: {
    baseURL: 'http://localhost:2035',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 5000, // 5s for clicks/fills
    navigationTimeout: 15000, // 15s for page loads
  },

  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: ['--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu'],
        },
      },
    },
  ],

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:2035',
    reuseExistingServer: true,
    timeout: 120000,
  },
  
  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'],
  ],
});

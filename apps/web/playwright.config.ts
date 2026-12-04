import { defineConfig, devices } from '@playwright/test';

// CHROME_PATH lets CI/dev machines point at an already-installed Chromium
// instead of downloading browsers. Run with `--reporter=line --output=<tmp dir>`
// to keep reports and traces out of the repo.
const executablePath = process.env.CHROME_PATH;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(executablePath ? { launchOptions: { executablePath } } : {}),
      },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
});

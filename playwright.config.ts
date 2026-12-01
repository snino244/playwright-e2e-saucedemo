import { defineConfig, devices } from '@playwright/test';
import { AUTH_STATE_PATH, BASE_URL } from './tests/helpers/env';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 1,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: BASE_URL,
    // The app exposes data-test attributes: page.getByTestId('login-button')
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // 1) Signs in once and saves the session for every other project.
    { name: 'setup', testMatch: /auth\.setup\.ts/ },

    // 2) Login tests must start logged out, so they do not reuse the session.
    {
      name: 'auth',
      testMatch: /auth\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    // 3) Everything else runs already authenticated, on three browsers.
    ...(['chromium', 'firefox', 'webkit'] as const).map((browser) => ({
      name: browser,
      testIgnore: [/auth\/.*\.spec\.ts/, /auth\.setup\.ts/],
      dependencies: ['setup'],
      use: {
        ...devices[
          browser === 'chromium'
            ? 'Desktop Chrome'
            : browser === 'firefox'
              ? 'Desktop Firefox'
              : 'Desktop Safari'
        ],
        storageState: AUTH_STATE_PATH,
      },
    })),
  ],
});

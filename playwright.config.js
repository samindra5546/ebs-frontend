import fs from 'node:fs';

import { defineConfig, devices } from '@playwright/test';

import { STORAGE_STATE } from './e2e/support/constants.js';

// Local credentials / overrides. Gitignored; CI supplies the same variable
// names as masked pipeline variables instead. See .env.e2e.example.
if (fs.existsSync('.env.e2e') && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile('.env.e2e');
}

// No E2E_BASE_URL -> test against a local Vite dev server, which Playwright
// starts (or reuses) itself. Set it to run against deployed dev or stage.
const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';
const isLocal = !process.env.E2E_BASE_URL;

// Local no-sudo setup (`yarn e2e:setup`) keeps the browser's system libraries
// in ~/.cache/usb-e2e and records the path as E2E_LD_LIBRARY_PATH. It has to
// reach the BROWSER process, not just this one, hence launchOptions.env.
// E2E_CHROMIUM_PATH is an optional override for an already-downloaded
// Chromium. Neither is needed in CI - the Playwright image has everything.
const libraryPath = [process.env.E2E_LD_LIBRARY_PATH, process.env.LD_LIBRARY_PATH]
  .filter(Boolean)
  .join(':');
const launchOptions = {
  ...(process.env.E2E_CHROMIUM_PATH && {
    executablePath: process.env.E2E_CHROMIUM_PATH,
    args: ['--no-sandbox']
  }),
  ...(process.env.E2E_LD_LIBRARY_PATH && {
    env: { ...process.env, LD_LIBRARY_PATH: libraryPath }
  })
};

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',

  // One worker by default: dev and stage are shared environments, and specs
  // that write vouchers should not race each other. Override with E2E_WORKERS.
  workers: Number(process.env.E2E_WORKERS) || 1,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,

  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'data-testid',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    launchOptions
  },

  projects: [
    // Logs in once and saves the session; every other project reuses it.
    { name: 'setup', testMatch: /.*\.setup\.js/ },
    {
      name: 'chromium',
      testIgnore: /.*\.setup\.js/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        // >= 1024px so the Odoo shell renders its full navbar, not the tray.
        viewport: { width: 1600, height: 900 },
        storageState: STORAGE_STATE
      }
    }
  ],

  webServer: isLocal
    ? {
        command: 'yarn dev',
        url: BASE_URL,
        reuseExistingServer: true,
        timeout: 120_000
      }
    : undefined
});

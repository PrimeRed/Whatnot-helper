import { defineConfig } from '@playwright/test';

// The whole project's end-to-end runner: no module owns it.
// One worker, since an extension needs a browser profile of its own
// (L13). A test that passes only on a second try has failed.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.spec.ts',
  workers: 1,
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  failOnFlakyTests: true,
  timeout: 30_000,
  reporter: [['./tools/checks/quiet-playwright.mjs']],
  outputDir: 'test-results',
  use: { trace: 'off', video: 'off', screenshot: 'off' },
});

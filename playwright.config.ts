import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://127.0.0.1:8082', browserName: 'chromium' },
  webServer: { command: 'npm run web -- --port 8082', url: 'http://127.0.0.1:8082', reuseExistingServer: !process.env.CI, timeout: 120_000 },
});

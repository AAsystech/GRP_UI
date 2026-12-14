import { defineConfig } from '@playwright/test';

const apiPort = Number(process.env.GRP_API_PORT ?? '8000');
const webPort = Number(process.env.GRP_WEB_PORT ?? '8082');
if (!Number.isInteger(apiPort) || apiPort < 1 || apiPort > 65535 || !Number.isInteger(webPort) || webPort < 1 || webPort > 65535) {
  throw new Error('GRP_API_PORT and GRP_WEB_PORT must be valid TCP ports.');
}
const webUrl = `http://127.0.0.1:${webPort}`;

export default defineConfig({
  testDir: './e2e',
  // Expo web runs a shared React Native renderer; parallel pages can race that
  // singleton and make otherwise independent route tests nondeterministic.
  workers: 1,
  use: { baseURL: webUrl, browserName: 'chromium' },
  webServer: {
    command: `npm run web -- --port ${webPort}`,
    url: webUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { ...process.env, EXPO_PUBLIC_API_URL: `http://127.0.0.1:${apiPort}` },
  },
});

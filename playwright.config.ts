import { defineConfig } from '@playwright/test';

const apiPort = Number(process.env.GRP_API_PORT ?? '8000');
const webPort = Number(process.env.GRP_WEB_PORT ?? '8082');
const webHost = process.env.GRP_WEB_HOST ?? '127.0.0.1';
if (!Number.isInteger(apiPort) || apiPort < 1 || apiPort > 65535 || !Number.isInteger(webPort) || webPort < 1 || webPort > 65535 || !['127.0.0.1', 'localhost'].includes(webHost)) {
  throw new Error('Use valid GRP_API_PORT and GRP_WEB_PORT values and the loopback GRP_WEB_HOST (localhost or 127.0.0.1).');
}
const webUrl = `http://${webHost}:${webPort}`;
const explicitlyTargetedExistingServer = process.env.GRP_WEB_HOST !== undefined || process.env.GRP_WEB_PORT !== undefined;

export default defineConfig({
  testDir: './e2e',
  // Expo web runs a shared React Native renderer; parallel pages can race that
  // singleton and make otherwise independent route tests nondeterministic.
  workers: 1,
  expect: { timeout: 12_000 },
  use: { baseURL: webUrl, browserName: 'chromium', launchOptions: {
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  } },
  webServer: explicitlyTargetedExistingServer ? undefined : {
    command: `npm run web -- --port ${webPort}`,
    url: webUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { ...process.env, EXPO_PUBLIC_API_URL: `http://127.0.0.1:${apiPort}` },
  },
});

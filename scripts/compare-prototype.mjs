import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const prototypePath = path.join(root, 'docs', 'prototype', 'index.html');
const outputDir = path.join(root, 'test-results');
const webOrigin = process.env.GRP_WEB_ORIGIN ?? 'http://localhost:8081';
assert.match(webOrigin, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/,
  'GRP_WEB_ORIGIN must point to a local Expo server');
mkdirSync(outputDir, { recursive: true });

const prototypeHtml = readFileSync(prototypePath, 'utf8');
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const prototypeAssets = [...prototypeHtml.matchAll(/data:image\/(png|webp);base64,([A-Za-z0-9+/=]+)/g)];
const appLogoHash = digest(readFileSync(path.join(root, 'assets', 'fixzup-logo.png')));
const appArtHash = digest(readFileSync(path.join(root, 'assets', 'fixzup-art.webp')));
assert(prototypeAssets.some(([_, kind, encoded]) => kind === 'png' && digest(Buffer.from(encoded, 'base64')) === appLogoHash),
  'The v1.5 logo asset must match the UI asset');
assert(prototypeAssets.some(([_, kind, encoded]) => kind === 'webp' && digest(Buffer.from(encoded, 'base64')) === appArtHash),
  'The v1.5 artwork must match the UI asset');

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const prototype = await page.goto(pathToFileURL(prototypePath).href, { waitUntil: 'domcontentloaded' });
  assert(prototype === null || prototype.ok(), 'The local v1.5 prototype must render');
  await page.locator('#authcard').waitFor();
  const prototypeCard = await page.locator('#authcard').evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    const auth = document.querySelector('#auth');
    return { x, y, width, height, backgroundPosition: auth ? getComputedStyle(auth).backgroundPosition : null };
  });
  await page.screenshot({ path: path.join(outputDir, 'prototype-v15.png'), fullPage: true });

  await page.goto(`${webOrigin}/signin`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  await page.getByRole('heading', { name: 'Sign in' }).waitFor({ timeout: 120_000 });
  await page.locator('img[src*="fixzup-art.webp"]').waitFor();
  const applicationCard = await page.getByRole('heading', { name: 'Sign in' }).evaluate((heading) => {
    let element = heading;
    while (element) {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      if (style.backgroundColor === 'rgb(255, 255, 255)' && rect.width > 450) {
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
      }
      element = element.parentElement;
    }
    return null;
  });
  const artworkPosition = await page.locator('img[src*="fixzup-art.webp"]').evaluate((image) => getComputedStyle(image).objectPosition);
  assert(applicationCard, 'The sign-in card must be discoverable for visual comparison');
  assert.equal(artworkPosition, '100% 50%', 'The sign-in artwork crop must match the v1.5 right-center position');
  for (const key of ['x', 'y', 'width', 'height']) {
    assert(Math.abs(applicationCard[key] - prototypeCard[key]) <= (key === 'y' ? 4 : 2),
      `Sign-in card ${key} differs from prototype: ${applicationCard[key]} vs ${prototypeCard[key]}`);
  }
  await page.screenshot({ path: path.join(outputDir, 'application-signin.png'), fullPage: true });
  process.stdout.write(JSON.stringify({
    viewport: '1440x900', logoAssetMatches: true, artworkAssetMatches: true,
    prototypeCard: Object.fromEntries(Object.entries(prototypeCard).filter(([key]) => key !== 'backgroundPosition')),
    applicationCard, artworkPosition, screenshots: ['prototype-v15.png', 'application-signin.png'],
  }) + '\n');
} finally {
  await browser.close();
}

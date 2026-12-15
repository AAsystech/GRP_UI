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
  process.stdout.write('browser-ready\n');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const prototype = await page.goto(pathToFileURL(prototypePath).href, { waitUntil: 'domcontentloaded' });
  assert(prototype === null || prototype.ok(), 'The local v1.5 prototype must render');
  await page.locator('#authcard').waitFor();
  process.stdout.write('prototype-rendered\n');
  const prototypeCard = await page.locator('#authcard').evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    const auth = document.querySelector('#auth');
    return { x, y, width, height, backgroundPosition: auth ? getComputedStyle(auth).backgroundPosition : null };
  });
  const prototypeArtworkMetrics = await page.locator('#auth').evaluate((hero) => {
    const rect = hero.getBoundingClientRect();
    const style = getComputedStyle(hero);
    return { hero: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      backgroundSize: style.backgroundSize, backgroundPosition: style.backgroundPosition };
  });
  await page.screenshot({ path: path.join(outputDir, 'prototype-v15.png'), fullPage: true });
  process.stdout.write('prototype-captured\n');

  let appResponse;
  let appRendered = false;
  let serviceCountryLabel = '';
  for (let attempt = 1; attempt <= 5; attempt++) {
    const countryResponsePromise = page.waitForResponse((response) => {
      try { return new URL(response.url()).pathname === '/api/v1/geography/countries'; }
      catch { return false; }
    }, { timeout: 15_000 }).catch(() => null);
    appResponse = await page.goto(`${webOrigin}/signin`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    try {
      await page.getByRole('heading', { name: 'Sign in' }).waitFor({ timeout: 8_000 });
      const countryResponse = await countryResponsePromise;
      assert(countryResponse?.ok(), 'The sign-in page must fetch its service countries from the database API');
      const countries = await countryResponse.json();
      assert(Array.isArray(countries) && countries.length > 0, 'The database API must return a service country');
      serviceCountryLabel = countries[0].label;
      await page.getByText(serviceCountryLabel, { exact: true }).waitFor({ state: 'visible', timeout: 8_000 });
      appRendered = true;
      break;
    } catch {
      process.stdout.write(`application-retry-${attempt}-http-${appResponse?.status() ?? 'unavailable'}\n`);
      await page.waitForTimeout(1_000);
    }
  }
  assert(appRendered, `The sign-in page did not render after retries (last HTTP ${appResponse?.status() ?? 'unavailable'})`);
  process.stdout.write('application-rendered\n');
  assert.equal(await page.getByText('Service country unavailable', { exact: true }).count(), 0,
    'The running application must load its service-country reference data before capture');
  await page.getByText('A product of AA Sys Technologies', { exact: true }).last().waitFor();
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
  const artworkMetrics = await page.locator('img[src*="fixzup-art.webp"]').evaluate((image) => {
    const rect = image.getBoundingClientRect();
    const style = getComputedStyle(image);
    const hero = image.parentElement?.getBoundingClientRect();
    return { image: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      natural: { width: image.naturalWidth, height: image.naturalHeight },
      objectFit: style.objectFit, objectPosition: style.objectPosition,
      container: hero ? { x: hero.x, y: hero.y, width: hero.width, height: hero.height } : null };
  });
  assert(applicationCard, 'The sign-in card must be discoverable for visual comparison');
  assert.equal(artworkPosition, '100% 50%', 'The sign-in artwork crop must match the v1.5 right-center position');
  for (const key of ['x', 'y', 'width', 'height']) {
    assert(Math.abs(applicationCard[key] - prototypeCard[key]) <= (key === 'y' ? 4 : 2),
      `Sign-in card ${key} differs from prototype: ${applicationCard[key]} vs ${prototypeCard[key]}`);
  }
  await page.screenshot({ path: path.join(outputDir, 'application-signin.png'), fullPage: true });
  process.stdout.write('application-captured\n');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(pathToFileURL(prototypePath).href, { waitUntil: 'domcontentloaded' });
  const mobilePrototypeCard = await page.locator('#authcard').evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  });
  const mobilePrototypeArtwork = await page.locator('#auth').evaluate((hero) => {
    const rect = hero.getBoundingClientRect();
    const style = getComputedStyle(hero);
    return { hero: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      backgroundSize: style.backgroundSize, backgroundPosition: style.backgroundPosition };
  });
  await page.screenshot({ path: path.join(outputDir, 'prototype-v15-mobile.png'), fullPage: true });
  let mobileAppResponse;
  let mobileCountries = [];
  let mobileRendered = false;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const countryResponsePromise = page.waitForResponse((response) => {
      try { return new URL(response.url()).pathname === '/api/v1/geography/countries'; }
      catch { return false; }
    }, { timeout: 15_000 }).catch(() => null);
    mobileAppResponse = await page.goto(`${webOrigin}/signin`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    try {
      await page.getByRole('heading', { name: 'Sign in' }).waitFor({ timeout: 8_000 });
      const response = await countryResponsePromise;
      assert(response?.ok(), 'Mobile sign-in must load service countries from the database API');
      mobileCountries = await response.json();
      assert(Array.isArray(mobileCountries) && mobileCountries.length > 0, 'Mobile sign-in requires a service country');
      await page.getByText(mobileCountries[0].label, { exact: true }).waitFor({ state: 'visible', timeout: 8_000 });
      mobileRendered = true;
      break;
    } catch {
      process.stdout.write(`mobile-retry-${attempt}-http-${mobileAppResponse?.status() ?? 'unavailable'}\n`);
      await page.waitForTimeout(1_000);
    }
  }
  assert(mobileRendered, `The mobile sign-in page did not render after retries (last HTTP ${mobileAppResponse?.status() ?? 'unavailable'})`);
  const mobileAppCard = await page.getByRole('heading', { name: 'Sign in' }).evaluate((heading) => {
    let element = heading;
    while (element) {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      if (style.backgroundColor === 'rgb(255, 255, 255)' && rect.width > 300) {
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
      }
      element = element.parentElement;
    }
    return null;
  });
  const mobileArtworkPosition = await page.locator('img[src*="fixzup-art.webp"]').evaluate((image) => getComputedStyle(image).objectPosition);
  const mobileArtworkMetrics = await page.locator('img[src*="fixzup-art.webp"]').evaluate((image) => {
    const rect = image.getBoundingClientRect();
    const parent = image.parentElement?.getBoundingClientRect();
    const style = getComputedStyle(image);
    return { image: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      natural: { width: image.naturalWidth, height: image.naturalHeight },
      objectFit: style.objectFit, objectPosition: style.objectPosition,
      container: parent ? { x: parent.x, y: parent.y, width: parent.width, height: parent.height } : null };
  });
  await page.screenshot({ path: path.join(outputDir, 'application-signin-mobile.png'), fullPage: true });
  await page.getByText('FixZup · Citizen services', { exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outputDir, 'application-signin-mobile-footer.png') });
  assert(mobileAppCard, 'The mobile sign-in card must be discoverable for comparison');
  process.stdout.write(JSON.stringify({
    viewport: '1440x900', logoAssetMatches: true, artworkAssetMatches: true,
    serviceCountryLoaded: serviceCountryLabel,
    applicationDocumentHeight: await page.evaluate(() => document.documentElement.scrollHeight),
    prototypeArtworkMetrics, artworkMetrics,
    prototypeCard: Object.fromEntries(Object.entries(prototypeCard).filter(([key]) => key !== 'backgroundPosition')),
    applicationCard, artworkPosition,
    mobile: { viewport: '390x844', serviceCountryLoaded: mobileCountries[0].label,
      prototypeCard: mobilePrototypeCard, applicationCard: mobileAppCard, artworkPosition: mobileArtworkPosition,
      prototypeArtwork: mobilePrototypeArtwork, artwork: mobileArtworkMetrics,
      screenshots: ['prototype-v15-mobile.png', 'application-signin-mobile.png', 'application-signin-mobile-footer.png'] },
    screenshots: ['prototype-v15.png', 'application-signin.png'],
  }) + '\n');
} finally {
  await browser.close();
}

import { expect, test } from '@playwright/test';

test('citizen home follows the v1.5 shell and keeps profile and messages separate', async ({ page }) => {
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Credentials': 'true',
    } });
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
      'Access-Control-Allow-Credentials': 'true',
    } });
    if (url.pathname.endsWith('/identity/me')) return json({ user_id: 42, first_name: 'Synthetic', last_name: 'Citizen',
      preferred_language: 'en', address_line1: 'Synthetic address', address_line2: null, postal_code: '500001',
      country_id: 1, state_area_id: 1, district_area_id: 2, sub_district_area_id: 3, local_body_area_id: 4,
      city_area_id: 5, email: null, email_verified: false });
    if (url.pathname.endsWith('/identity/profile')) return json({ status: 'updated' });
    if (url.pathname.endsWith('/identity/logout')) return json({ status: 'signed_out' });
    return json({ detail: 'unexpected' }, 404);
  });

  await page.goto('/citizen');
  const header = page.getByTestId('fixzup-header');
  await expect(header).toHaveCSS('background-color', 'rgb(23, 22, 28)');
  await expect(page.getByRole('button', { name: 'English' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'తెలుగు' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit grievance' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'My grievances' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Profile' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Messages' })).toBeVisible();
  await expect(page.getByText(/first administrator/i)).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Submit grievance' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'English' })).toBeVisible();
  expect(await page.locator('body').evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(390);
});

test('sign-in keeps less common verification paths in the prototype-style disclosure', async ({ page }) => {
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/geography/countries')) return route.fulfill({ status: 200, json: [
      { id: 1, code: 'IND', label: 'India' },
    ], headers: { 'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
      'Access-Control-Allow-Credentials': 'true' } });
    return route.fulfill({ status: 404, json: { detail: 'not found' }, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
      'Access-Control-Allow-Credentials': 'true' } });
  });
  await page.goto('/signin');
  await expect(page.locator('img[src*="fixzup-art.webp"]')).toHaveCSS('object-position', '100% 50%');
  const disclosure = page.getByRole('button', { name: /Other account options/ });
  await expect(disclosure).toBeVisible();
  await expect(page.getByRole('button', { name: 'Verify a provisioned staff account' })).toHaveCount(0);
  await disclosure.click();
  await expect(page.getByRole('button', { name: 'Verify a provisioned staff account' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Verify an administrator-created citizen account' })).toBeVisible();
});

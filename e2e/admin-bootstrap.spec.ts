import { expect, test } from '@playwright/test';

test('verified citizen completes the local first-administrator bootstrap', async ({ page }) => {
  let bootstrapped = false;
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8094',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Credentials': 'true',
    } });
    if (url.pathname.endsWith('/geography/countries')) return route.fulfill({ status: 200, json: [{ id: 1, code: 'IND', label: 'India' }] });
    if (url.pathname.endsWith('/identity/me')) return route.fulfill({ status: 200, json: {
      first_name: 'Synthetic', last_name: 'Citizen', address_line1: 'Test address', address_line2: null,
      postal_code: '500001', preferred_language: 'en', email: 'admin@example.invalid', email_verified: true,
    } });
    if (url.pathname.endsWith('/admin/bootstrap')) {
      bootstrapped = true;
      return route.fulfill({ status: 200, json: { status: 'administrator_ready', landing: 'administrator' } });
    }
    if (url.pathname.endsWith('/staff/dashboard')) return route.fulfill({ status: 200, json: {
      first_name: 'Synthetic', last_name: 'Citizen', preferred_language: 'en', designation: 'Administrator',
      department_names: [], roles: ['ADMINISTRATOR'],
      permissions: ['ADMIN_DASHBOARD', 'CITIZEN_PROVISION', 'STAFF_PROVISION'], work_queue: [],
    } });
    if (url.pathname.endsWith('/admin/staff/options')) return route.fulfill({ status: 200, json: {
      departments: [{ option_type: 'DEPARTMENT', option_id: 1, label: 'Synthetic Department' }],
      designations: [{ option_type: 'DESIGNATION', option_id: 1, label: 'Synthetic Designation' }],
    } });
    return route.fulfill({ status: 404, json: { detail: 'unexpected' } });
  });
  await page.goto('/admin-bootstrap', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Set up the first administrator' })).toBeVisible();
  await page.getByRole('button', { name: 'Complete administrator setup' }).click();
  await expect.poll(() => bootstrapped).toBe(true);
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole('heading', { name: 'Administration' })).toBeVisible();
  await expect(page.getByText('Synthetic Citizen')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add staff account' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add citizen' })).toBeVisible();
});

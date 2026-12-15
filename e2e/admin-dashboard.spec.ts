import { expect, test } from '@playwright/test';

test('OTP login sends an administrator to the protected administration workspace', async ({ page }) => {
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Credentials': 'true',
    } });
    if (url.pathname.endsWith('/geography/countries')) return route.fulfill({ status: 200, json: [{ id: 1, code: 'IND', label: 'India' }] });
    if (url.pathname.endsWith('/identity/login/challenges')) return route.fulfill({ status: 200, json: { challenge_id: 'synthetic' } });
    if (url.pathname.endsWith('/identity/login/verify')) return route.fulfill({ status: 200, json: { status: 'authenticated', landing: 'administrator' } });
    if (url.pathname.endsWith('/staff/dashboard')) return route.fulfill({ status: 200, json: {
      first_name: 'Synthetic', last_name: 'Administrator', preferred_language: 'en', designation: 'Administrator',
      department_names: [], roles: ['ADMINISTRATOR'], permissions: ['ADMIN_DASHBOARD', 'CITIZEN_PROVISION', 'STAFF_PROVISION'], work_queue: [],
    } });
    if (url.pathname.endsWith('/admin/staff/options')) return route.fulfill({ status: 200, json: {
      departments: [{ option_type: 'DEPARTMENT', option_id: 1, label: 'Synthetic Department' }],
      designations: [{ option_type: 'DESIGNATION', option_id: 1, label: 'Synthetic Designation' }],
    } });
    if (url.pathname.endsWith('/identity/logout')) return route.fulfill({ status: 200, json: { status: 'logged_out' } });
    return route.fulfill({ status: 404, json: { detail: 'unexpected' } });
  });

  await page.goto('/signin');
  await page.getByLabel('Mobile number').fill('+12025550188');
  await page.getByRole('button', { name: 'Send OTP' }).click();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole('heading', { name: 'Administration' })).toBeVisible();
  await expect(page.getByText('Departments available')).toBeVisible();
  await expect(page.getByText('Government designations')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add staff account' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add citizen' })).toBeVisible();
  await expect(page.getByText('Assigned work')).toHaveCount(0);

  await page.getByRole('button', { name: 'Add staff account' }).click();
  await expect(page).toHaveURL(/\/admin-staff$/);
  await expect(page.getByRole('heading', { name: 'Add staff account' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to administration' }).click();
  await expect(page).toHaveURL(/\/admin$/);
});

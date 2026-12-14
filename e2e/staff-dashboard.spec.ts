import { expect, test } from '@playwright/test';

test('staff dashboard renders only the authorized role and assigned work in Telugu', async ({ page }) => {
  let logoutRequested = false;
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/staff/dashboard')) return route.fulfill({ status: 200, json: {
      first_name: 'Synthetic', last_name: 'Officer', preferred_language: 'te', designation: 'Field Officer',
      department_names: ['RWS'], roles: ['OFFICER'], permissions: ['OFFICER_DASHBOARD'],
      work_queue: [{ ticket_id: 77, ticket_number: 'FZU-77', title: 'Synthetic water service issue',
        current_status: 'IN_PROGRESS', priority: null, created_at: '2026-12-13T10:00:00' }],
    } });
    if (url.pathname.endsWith('/identity/logout')) { logoutRequested = true; return route.fulfill({ status: 200, json: { status: 'signed_out' } }); }
    return route.fulfill({ status: 404, json: { detail: 'unexpected' } });
  });
  await page.goto('/staff');
  await expect(page.getByRole('heading', { name: 'సిబ్బంది డాష్‌బోర్డ్' })).toBeVisible();
  await expect(page.getByText('పర్యవేక్షకుడు')).toHaveCount(0);
  await expect(page.getByText('అధికారి')).toBeVisible();
  await expect(page.getByText('Synthetic water service issue')).toBeVisible();
  await expect(page.getByText('స్థితి: పనిలో ఉంది')).toBeVisible();
  await page.getByRole('button', { name: 'సైన్ అవుట్' }).click();
  await expect.poll(() => logoutRequested).toBe(true);
});

test('OTP login routes a server-authorized supervisor to the staff workspace', async ({ page }) => {
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Credentials': 'true',
    } });
    if (url.pathname.endsWith('/identity/login/challenges')) return route.fulfill({ status: 200, json: { challenge_id: 'synthetic' } });
    if (url.pathname.endsWith('/identity/login/verify')) return route.fulfill({ status: 200, json: { status: 'authenticated', landing: 'supervisor' } });
    if (url.pathname.endsWith('/staff/dashboard')) return route.fulfill({ status: 200, json: {
      first_name: 'Synthetic', last_name: 'Supervisor', preferred_language: 'en', designation: 'Area Supervisor',
      department_names: ['Panchayati Raj Administration'], roles: ['SUPERVISOR'], permissions: ['SUPERVISOR_DASHBOARD'], work_queue: [],
    } });
    return route.fulfill({ status: 404, json: { detail: 'unexpected' } });
  });
  await page.goto('/signin');
  await page.getByLabel('Mobile number or email').fill('+12025550188');
  await page.getByRole('button', { name: 'Send verification code' }).click();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page).toHaveURL(/\/staff$/);
  await expect(page.getByText('Supervisor', { exact: true })).toBeVisible();
  await expect(page.getByText('Panchayati Raj Administration')).toBeVisible();
});

import { expect, test, type Route } from '@playwright/test';

const json = (route: Route, body: unknown, status = 200) =>
  route.fulfill({ status, json: body, headers: {
    'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
    'Access-Control-Allow-Credentials': 'true',
  } });

test('administrator creates pending citizen, citizen verifies mobile, then signs in separately', async ({ page }) => {
  const areas = [
    { id: 100, parent_id: null, kind: 'COUNTRY', label: 'India root' },
    { id: 101, parent_id: 100, kind: 'STATE', label: 'Synthetic state' },
    { id: 102, parent_id: 101, kind: 'DISTRICT', label: 'Synthetic district' },
    { id: 103, parent_id: 102, kind: 'SUB_DISTRICT', label: 'Synthetic mandal' },
    { id: 104, parent_id: 103, kind: 'LOCAL_BODY', label: 'Synthetic local body' },
    { id: 105, parent_id: 104, kind: 'VILLAGE', label: 'Synthetic village' },
  ];
  let provision: Record<string, unknown> | undefined;
  let otpSends = 0;
  let activations = 0;
  let loginChallenge = 0;
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url()); const path = url.pathname;
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Credentials': 'true',
    } });
    if (path.endsWith('/staff/dashboard')) return json(route, { first_name: 'Synthetic', last_name: 'Admin',
      preferred_language: 'en', designation: 'Administrator', department_names: [], roles: ['ADMINISTRATOR'],
      permissions: ['CITIZEN_PROVISION'], work_queue: [] });
    if (path.endsWith('/geography/countries')) return json(route, [{ id: 1, code: 'IN', label: 'India' }]);
    if (path.endsWith('/geography/areas')) {
      const parent = url.searchParams.get('parent_id');
      return json(route, (parent === null ? [areas[0]] : areas.filter((area) => area.parent_id === Number(parent)))
        .map((area) => ({ ...area, country_id: 1 })));
    }
    if (path.endsWith('/admin/citizens') && route.request().method() === 'POST') {
      provision = route.request().postDataJSON(); return json(route, { status: 'pending_verification', user_id: 4201 });
    }
    if (path.endsWith('/provisioned-citizen/challenges')) { otpSends += 1; return json(route, { challenge_id: 'citizen-verification', status: 'if_eligible_sent' }); }
    if (path.endsWith('/provisioned-citizen/verify')) { activations += 1; return json(route, { status: 'verified', next_step: 'sign_in' }); }
    if (path.endsWith('/login/challenges')) { loginChallenge += 1; return json(route, { challenge_id: 'separate-login' }); }
    if (path.endsWith('/login/verify')) return json(route, { status: 'authenticated', landing: 'citizen' });
    if (path.endsWith('/identity/me')) return json(route, { first_name: 'Synthetic', last_name: 'Citizen', address_line1: 'Test address',
      address_line2: null, postal_code: '500001', preferred_language: 'en', email: null, email_verified: false });
    return json(route, { detail: 'unexpected' }, 404);
  });

  await page.goto('/admin-citizen');
  await page.getByLabel('First name').fill('Synthetic');
  await page.getByLabel('Last name').fill('Citizen');
  await page.getByLabel('Mobile number (+country code)').fill('+12025550202');
  await page.getByLabel('Address line 1').fill('Test address');
  await page.getByLabel('PIN / Postal code').fill('500001');
  await page.getByRole('button', { name: 'Choose country' }).click();
  for (const label of ['India', 'Synthetic state', 'Synthetic district', 'Synthetic mandal', 'Synthetic local body', 'Synthetic village']) {
    await page.getByRole('button', { name: label, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Create pending account' }).click();
  await expect(page.getByText(/Pending citizen account created\./)).toBeVisible();
  expect(provision).toMatchObject({ first_name: 'Synthetic', mobile: '+12025550202', country_id: 1,
    state_area_id: 101, district_area_id: 102, sub_district_area_id: 103, local_body_area_id: 104,
    city_area_id: 105, language: 'en' });
  expect(otpSends).toBe(0);

  await page.goto('/citizen-enroll');
  await page.getByLabel('Mobile number').fill('+12025550202');
  await page.getByRole('button', { name: 'Send SMS code' }).click();
  await page.getByLabel('SMS verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page.getByText(/Account activated\./)).toBeVisible();
  expect(otpSends).toBe(1); expect(activations).toBe(1);

  await page.goto('/signin');
  await page.getByLabel('Mobile number or email').fill('+12025550202');
  await page.getByRole('button', { name: 'Send verification code' }).click();
  await page.getByLabel('Verification code').fill('654321');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page.getByText('Welcome, Synthetic')).toBeVisible();
  expect(loginChallenge).toBe(1);
});

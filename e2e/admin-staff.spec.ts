import { expect, test, type Route } from '@playwright/test';

const json = (route: Route, body: unknown, status = 200) =>
  route.fulfill({ status, json: body });

test('administrator provisions pending staff without sending OTP, then both contacts activate the account', async ({ page }) => {
  let provisionPayload: Record<string, unknown> | undefined;
  let verificationSends = 0;
  let verificationStep = 0;
  const areas = [
    { id: 100, parent_id: null, kind: 'COUNTRY', label: 'India root' },
    { id: 101, parent_id: 100, kind: 'STATE', label: 'Synthetic state' },
    { id: 102, parent_id: 101, kind: 'DISTRICT', label: 'Synthetic district' },
    { id: 103, parent_id: 102, kind: 'SUB_DISTRICT', label: 'Synthetic mandal' },
    { id: 104, parent_id: 103, kind: 'LOCAL_BODY', label: 'Synthetic local body' },
    { id: 105, parent_id: 104, kind: 'VILLAGE', label: 'Synthetic village' },
  ];
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8094',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Credentials': 'true',
    } });
    if (url.pathname.endsWith('/admin/staff/options')) return json(route, {
      departments: [{ option_type: 'DEPARTMENT', option_id: 2, label: 'Rural Water Supply' }],
      designations: [{ option_type: 'DESIGNATION', option_id: 10, label: 'SARPANCH' }],
    });
    if (url.pathname.endsWith('/staff/dashboard')) return json(route, {
      first_name: 'Synthetic', last_name: 'Admin', preferred_language: 'en', designation: 'Administrator',
      department_names: [], roles: ['ADMINISTRATOR'], permissions: ['STAFF_PROVISION'], work_queue: [],
    });
    if (url.pathname.endsWith('/geography/countries')) return json(route, [{ id: 1, code: 'IN', label: 'India' }]);
    if (url.pathname.endsWith('/geography/areas')) {
      const parent = url.searchParams.get('parent_id');
      const items = parent === null ? [areas[0]] : areas.filter((item) => item.parent_id === Number(parent));
      return json(route, items.map((item) => ({ ...item, country_id: 1 })));
    }
    if (url.pathname.endsWith('/admin/staff') && route.request().method() === 'POST') {
      provisionPayload = route.request().postDataJSON();
      return json(route, { status: 'pending_verification', user_id: 4102 });
    }
    if (url.pathname.endsWith('/staff-verification/challenges')) {
      verificationSends += 1;
      return json(route, { challenge_id: `staff-${verificationSends}`, status: 'if_eligible_sent' });
    }
    if (url.pathname.endsWith('/staff-verification/verify')) {
      verificationStep += 1;
      return json(route, { status: 'verified', account_ready: verificationStep === 2,
        next_step: verificationStep === 2 ? 'sign_in' : 'verify_other_contact' });
    }
    return json(route, { detail: 'unexpected' }, 404);
  });
  await page.goto('/admin-staff');
  await page.getByLabel('First name').fill('Synthetic');
  await page.getByLabel('Last name').fill('Officer');
  await page.getByLabel('Mobile number').fill('+12025550199');
  await page.getByLabel('Official email').fill('officer@example.invalid');
  await page.getByLabel('Employee number').fill('SYNTH-4102');
  await page.getByRole('button', { name: 'Government designation' }).click();
  await page.getByRole('button', { name: 'SARPANCH', exact: true }).click();
  await page.getByRole('button', { name: 'Department', exact: true }).click();
  await page.getByRole('button', { name: 'Rural Water Supply', exact: true }).click();
  await page.getByRole('button', { name: 'Choose country' }).click();
  for (const label of ['India', 'Synthetic state', 'Synthetic district', 'Synthetic mandal', 'Synthetic local body', 'Synthetic village']) {
    await page.getByRole('button', { name: label, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Create pending account' }).click();
  await expect(page.getByText(/Account created\./)).toBeVisible();
  expect(provisionPayload).toMatchObject({ application_role: 'OFFICER', department_id: 2,
    designation_role_id: 10, jurisdiction_area_ids: [105] });
  expect(verificationSends).toBe(0);

  await page.goto('/staff-enroll');
  await page.getByLabel('Mobile number or official email').fill('+12025550199');
  await page.getByRole('button', { name: 'Send code' }).click();
  await expect(page.getByText(/If a staff account is awaiting verification/)).toBeVisible();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify contact' }).click();
  await expect(page.getByText(/Contact verified\./)).toBeVisible();
  await page.getByLabel('Mobile number or official email').fill('officer@example.invalid');
  await page.getByRole('button', { name: 'Send code' }).click();
  await page.getByLabel('Verification code').fill('654321');
  await page.getByRole('button', { name: 'Verify contact' }).click();
  await expect(page.getByText(/Both contacts are verified/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Go to sign in' })).toBeVisible();
  expect(verificationSends).toBe(2);
});

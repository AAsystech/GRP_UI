import { expect, test } from '@playwright/test';

// Browser interaction test: backend responses are synthetic and cannot send OTPs.
test('citizen registration, separate login, profile edit and email verification', async ({ page }) => {
  const kinds = ['COUNTRY', 'STATE', 'DISTRICT', 'SUB_DISTRICT', 'LOCAL_BODY', 'VILLAGE'];
  const labels = ['Country root', 'Test state', 'Test district', 'Test mandal', 'Test local body', 'Test village'];
  let signedIn = false;
  let emailVerified = false;
  let firstName = 'Synthetic';
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body, headers: { 'Access-Control-Allow-Origin': route.request().headers()['origin'] ?? 'http://127.0.0.1:8082', 'Access-Control-Allow-Credentials': 'true' } });
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': 'http://127.0.0.1:8082', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Credentials': 'true' } });
    if (path.endsWith('/geography/countries')) return json([{ id: 1, code: 'IN', label: 'India' }]);
    if (path.endsWith('/geography/areas')) {
      const parent = url.searchParams.get('parent_id');
      const index = parent === null ? 0 : Number(parent);
      return json(index < kinds.length ? [{ id: index + 1, country_id: 1, parent_id: index || null, kind: kinds[index], label: labels[index] }] : []);
    }
    if (path.endsWith('/registration/challenges')) return route.request().postDataJSON().mobile.startsWith('+') ? json({ challenge_id: 'registration' }) : json({ detail: 'Invalid request', fields: ['mobile'] }, 422);
    if (path.endsWith('/registration/verify')) return json({ status: 'registered', next_step: 'sign_in' });
    if (path.endsWith('/login/challenges')) return json({ challenge_id: 'login' });
    if (path.endsWith('/login/verify')) { signedIn = true; return json({ status: 'authenticated', landing: 'citizen' }); }
    if (path.endsWith('/email/challenges')) return json({ challenge_id: 'email' });
    if (path.endsWith('/email/verify')) { emailVerified = true; return json({ status: 'verified' }); }
    if (path.endsWith('/identity/me') && route.request().method() === 'POST') { firstName = route.request().postDataJSON().first_name; return json({ status: 'updated' }); }
    if (path.endsWith('/identity/me')) return signedIn ? json({ first_name: firstName, last_name: 'Citizen', address_line1: 'Test address', address_line2: null, postal_code: '500001', preferred_language: 'en', email: 'test@example.invalid', email_verified: emailVerified }) : json({ detail: 'unavailable' }, 401);
    return json({ detail: 'unexpected' }, 404);
  });
  await page.goto('/signin');
  await page.getByRole('button', { name: 'New citizen? Register' }).click();
  await page.getByLabel('First name').fill('Synthetic');
  await page.getByLabel('Last name').fill('Citizen');
  await page.getByLabel('Mobile number', { exact: true }).fill('2025550198');
  await page.getByLabel('Email (optional)').fill('test@example.invalid');
  await page.getByRole('button', { name: 'Choose country' }).click();
  for (const label of ['India', 'Test state', 'Test district', 'Test mandal', 'Test local body', 'Test village']) await page.getByRole('button', { name: label, exact: true }).click();
  await page.getByLabel('Address line 1').fill('Test address');
  await page.getByLabel('PIN / Postal code').fill('500001');
  await page.getByRole('button', { name: 'Verify mobile number' }).click();
  await expect(page.getByText('Enter your mobile number with the country code, for example +91 followed by your number.')).toBeVisible();
  await page.getByLabel('Mobile number', { exact: true }).fill('+12025550198');
  await page.getByRole('button', { name: 'Verify mobile number' }).click();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page.getByText('Registration complete. Sign in with a new verification code.')).toBeVisible();
  expect(signedIn).toBe(false);
  await page.getByLabel('Mobile number').fill('+12025550198');
  await page.getByRole('button', { name: 'Send OTP' }).click();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page.getByRole('heading', { name: 'How can we help?' })).toBeVisible();
  await page.getByRole('button', { name: 'Profile' }).click();
  await page.getByLabel('First name').fill('Updated');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Your profile was updated.')).toBeVisible();
  await page.getByRole('button', { name: 'Verify email' }).click();
  await page.getByLabel('Email verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page.getByText(/test@example\.invalid.*Verified/)).toBeVisible();
});

test('sign-in offers separate mobile and verified-email OTP entry', async ({ page }) => {
  let requestedContact = '';
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
      'Access-Control-Allow-Credentials': 'true',
    } });
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: {
      'Access-Control-Allow-Origin': 'http://127.0.0.1:8082', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Credentials': 'true',
    } });
    if (path.endsWith('/geography/countries')) return json([{ id: 1, code: 'IND', label: 'India' }]);
    if (path.endsWith('/identity/login/challenges')) {
      requestedContact = route.request().postDataJSON().contact;
      return json({ challenge_id: 'email-login' });
    }
    if (path.endsWith('/identity/login/verify')) return json({ status: 'authenticated', landing: 'citizen' });
    if (path.endsWith('/identity/me')) return json({ first_name: 'Synthetic', last_name: 'Citizen', address_line1: 'Test address',
      address_line2: null, postal_code: '500001', preferred_language: 'en', email: 'synthetic@example.invalid', email_verified: true });
    return json({ detail: 'unexpected' }, 404);
  });

  await page.goto('/signin');
  await expect(page.getByText('India', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Use verified email instead' }).click();
  await page.getByLabel('Verified email address').fill('synthetic@example.invalid');
  await page.getByRole('button', { name: 'Send OTP' }).click();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page).toHaveURL(/\/citizen$/);
  expect(requestedContact).toBe('synthetic@example.invalid');
});

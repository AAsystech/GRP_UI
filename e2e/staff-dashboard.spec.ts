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
  await expect(page.getByRole('heading', { name: 'సిబ్బంది కార్యస్థలం' })).toBeVisible();
  await expect(page.getByText('పర్యవేక్షకుడు')).toHaveCount(0);
  await expect(page.getByText('అధికారి')).toBeVisible();
  await expect(page.getByText('Synthetic water service issue')).toBeVisible();
  await expect(page.getByText('స్థితి: పని జరుగుతోంది')).toBeVisible();
  await page.getByRole('button', { name: 'సైన్ అవుట్' }).click();
  await expect.poll(() => logoutRequested).toBe(true);
});

test('officer reviews an assigned plan and records citizen-safe and internal progress', async ({ page }) => {
  let planState = 'PENDING_OFFICER_REVIEW';
  let caseStatus = 'ASSIGNED';
  const comments: { comment_id: number; comment_text: string; visibility: 'PUBLIC'|'INTERNAL'; created_at: string }[] = [];
  let languagePreference: string | null = null;
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/staff/dashboard')) return route.fulfill({ status: 200, json: {
      first_name: 'Synthetic', last_name: 'Officer', preferred_language: 'en', designation: 'Field Officer',
      department_names: ['Rural Water Supply'], roles: ['OFFICER'], permissions: ['OFFICER_DASHBOARD'],
      availability_status: 'AVAILABLE', work_queue: [{ ticket_id: 77, ticket_number: 'FZU-SYNTH-77',
        title: 'Synthetic water service report', current_status: 'ASSIGNED', priority: null, created_at: '2026-12-13T10:00:00' }],
    } });
    if (url.pathname.endsWith('/staff/cases/77')) {
      const detail: Record<string, unknown> = {
      ticket_id: 77, ticket_number: 'FZU-SYNTH-77', title: 'Synthetic water service report',
      description: 'Synthetic report: service is unavailable at the test address.', current_status: caseStatus,
      priority: null, created_at: '2026-12-13T10:00:00', language_code: 'en', incident_area_id: 22001,
      area_label: 'Synthetic test village', department_name: 'Rural Water Supply', routing_state: 'ASSIGNED', routing_reason: 'ASSIGNED',
      status_history: [{ old_status: 'OPEN', new_status: 'ASSIGNED', changed_at: '2026-12-13T10:05:00', change_reason: 'Synthetic test assignment' }],
      attachments: [], recommendation: null,
      action_plan: { plan_id: 91, state: planState, review_note: null, reviewed_at: null,
        actions: [{ action_id: 1, sequence_no: 1, description: 'Inspect the reported service area.', evidence_to_collect: ['Inspection note'], state: 'PROPOSED' }] },
      };
      if (comments.length) detail.comments = comments;
      return route.fulfill({ status: 200, json: detail });
    }
    if (url.pathname.endsWith('/review')) {
      planState = 'APPROVED';
      return route.fulfill({ status: 200, json: { plan_id: 91, state: planState } });
    }
    if (url.pathname.endsWith('/start-work')) {
      caseStatus = 'IN_PROGRESS';
      return route.fulfill({ status: 200, json: { current_status: caseStatus } });
    }
    if (url.pathname.endsWith('/comments')) {
      const submitted = route.request().postDataJSON() as { comment_text: string; visibility: 'PUBLIC'|'INTERNAL' };
      comments.push({ ...submitted, comment_id: comments.length + 1, created_at: '2026-12-13T10:15:00' });
      return route.fulfill({ status: 200, json: { status: 'recorded' } });
    }
    if (url.pathname.endsWith('/identity/language')) {
      languagePreference = (route.request().postDataJSON() as { language: string }).language;
      return route.fulfill({ status: 200, json: { status: 'updated', preferred_language: languagePreference } });
    }
    return route.fulfill({ status: 404, json: { detail: 'unexpected' } });
  });

  await page.goto('/staff');
  await page.getByRole('button', { name: 'Open case: FZU-SYNTH-77' }).click();
  await expect(page).toHaveURL(/\/staff-case\/77$/);
  await expect(page.getByRole('heading', { name: 'Case details' })).toBeVisible();
  await expect(page.getByText('Synthetic report: service is unavailable at the test address.')).toBeVisible();
  await page.getByRole('button', { name: 'Approve plan' }).click();
  await expect(page.getByText('Approved', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start work' }).click();
  await expect(page.getByText('Status: In progress')).toBeVisible();
  await page.getByLabel('Write a factual update').fill('Synthetic update visible to the citizen.');
  await page.getByRole('button', { name: 'Record update' }).click();
  await expect(page.getByText('Synthetic update visible to the citizen.')).toBeVisible();
  await page.getByRole('button', { name: 'Internal to staff' }).click();
  await page.getByLabel('Write a factual update').fill('Synthetic staff-only coordination note.');
  await page.getByRole('button', { name: 'Record update' }).click();
  await expect(page.getByText('Synthetic staff-only coordination note.')).toBeVisible();
  await page.getByRole('button', { name: 'తె' }).click();
  await expect(page.getByRole('heading', { name: 'కేసు వివరాలు' })).toBeVisible();
  await expect.poll(() => languagePreference).toBe('te');
  expect(comments.map((item) => item.visibility)).toEqual(['PUBLIC', 'INTERNAL']);
});

test('OTP login routes a server-authorized supervisor to the staff workspace', async ({ page }) => {
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: {
      'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Credentials': 'true',
    } });
    if (url.pathname.endsWith('/geography/countries')) return route.fulfill({ status: 200, json: [{ id: 1, code: 'IND', label: 'India' }] });
    if (url.pathname.endsWith('/identity/login/challenges')) return route.fulfill({ status: 200, json: { challenge_id: 'synthetic' } });
    if (url.pathname.endsWith('/identity/login/verify')) return route.fulfill({ status: 200, json: { status: 'authenticated', landing: 'supervisor' } });
    if (url.pathname.endsWith('/staff/dashboard')) return route.fulfill({ status: 200, json: {
      first_name: 'Synthetic', last_name: 'Supervisor', preferred_language: 'en', designation: 'Area Supervisor',
      department_names: ['Panchayati Raj Administration'], roles: ['SUPERVISOR'], permissions: ['SUPERVISOR_DASHBOARD'], work_queue: [],
    } });
    return route.fulfill({ status: 404, json: { detail: 'unexpected' } });
  });
  await page.goto('/signin');
  await page.getByLabel('Mobile number').fill('+12025550188');
  await page.getByRole('button', { name: 'Send OTP' }).click();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page).toHaveURL(/\/staff$/);
  await expect(page.getByText('Supervisor', { exact: true })).toBeVisible();
  await expect(page.getByText('Panchayati Raj Administration')).toBeVisible();
});

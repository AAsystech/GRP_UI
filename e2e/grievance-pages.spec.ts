import { expect, test, type Page } from '@playwright/test';

type RequestBody = Record<string, unknown>;

function mockIdentityAndGrievances(page: Page,
  submit: (body: RequestBody) => void, language: 'en'|'te' = 'en',
  detailResponse?: () => RequestBody | null) {
  return page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const origin = route.request().headers().origin ?? 'http://127.0.0.1:8081';
    const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' };
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body, headers });
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: {
      ...headers, 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    } });
    if (url.pathname.endsWith('/identity/me')) return json({ user_id: 42, first_name: 'Synthetic',
      last_name: 'Citizen', preferred_language: language, address_line1: 'Synthetic address',
      address_line2: null, postal_code: '500001', country_id: 1, state_area_id: 1,
      district_area_id: 2, sub_district_area_id: 3, local_body_area_id: 4, city_area_id: 5,
      email: null, email_verified: false });
    if (/\/grievances\/\d+$/.test(url.pathname) && route.request().method() === 'GET') {
      const detail = detailResponse?.();
      if (detailResponse && detail === null) return json({ detail: 'temporary failure' }, 503);
      return json(detail ?? { ticket_id: 75, ticket_number: 'FZU-75', title: null,
        current_status: 'OPEN', created_at: '2026-12-15T12:00:00Z', description: 'Synthetic water supply interruption.',
        language_code: language, priority: null, incident_area_id: null, area_label: null, summary: null,
        department_name: null, officer_name: null, officer_designation: null, officer_public_email: null,
        routing_state: 'PENDING', routing_reason: null, status_history: [], processing_status: 'PENDING' });
    }
    if (url.pathname.endsWith('/grievances') && route.request().method() === 'POST') {
      submit(route.request().postDataJSON() as RequestBody);
      return json({ ticket_id: 75, ticket_number: 'FZU-75', created: true,
        status: 'OPEN', routing_state: 'PENDING', attachment_stored: false });
    }
    if (url.pathname.endsWith('/grievances')) return json([{ ticket_id: 75,
      ticket_number: 'FZU-75', title: 'Synthetic water issue', current_status: 'OPEN',
      created_at: '2026-12-15T12:00:00Z', description: 'Synthetic water supply interruption.',
      language_code: language, priority: null, incident_area_id: null, area_label: null,
      summary: null, department_name: null, officer_name: null, officer_designation: null,
      officer_public_email: null, routing_state: 'PENDING_ROUTING',
      routing_reason: 'PENDING_AI_PROCESSING', status_history: [] }]);
    if (url.pathname.endsWith('/identity/language')) return json({ status: 'updated', preferred_language: language });
    return json({ detail: 'unexpected' }, 404);
  });
}

test('citizen submits typed grievance once without pre-submission AI or location steps', async ({ page }) => {
  test.setTimeout(120_000);
  const submitted: RequestBody[] = [];
  await mockIdentityAndGrievances(page, (body) => submitted.push(body));

  await page.goto('/citizen', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await page.getByRole('button', { name: 'Type', exact: true }).click();
  await page.getByLabel('What happened?').fill('Synthetic public park water tap is not working.');
  await expect(page.getByRole('button', { name: 'Understand with AI' })).toHaveCount(0);
  await expect(page.getByLabel('Where did this happen? (optional)')).toHaveCount(0);
  await expect(page.getByLabel('Title')).toHaveCount(0);
  await page.getByRole('button', { name: 'Submit grievance' }).click();

  await expect(page.getByText('FZU-75')).toBeVisible();
  await expect(page.getByText('Registration succeeded. Processing and assignment are separate.')).toBeVisible();
  await expect(page.getByText('Processing is pending')).toBeVisible();
  expect(submitted).toHaveLength(1);
  expect(submitted[0]).toMatchObject({ input_mode: 'TEXT',
    description: 'Synthetic public park water tap is not working.',
    language: 'en', source_channel: 'WEB' });
  expect(submitted[0]).not.toHaveProperty('external_ai_consent');
  expect(typeof submitted[0].idempotency_key).toBe('string');
  expect(submitted[0]).not.toHaveProperty('incident_area_id');
  expect(submitted[0]).not.toHaveProperty('title');

  await page.getByRole('button', { name: 'My grievances' }).click();
  await expect(page.getByText('FZU-75', { exact: false })).toBeVisible({ timeout: 60_000 });
  await page.getByRole('button', { name: /FZU-75/ }).click();
  await expect(page.getByText('Synthetic water supply interruption.')).toBeVisible();
});

test('citizen automatically sees backend assignment details after processing', async ({ page }) => {
  const assigned = { ticket_id: 75, ticket_number: 'FZU-75', title: 'Water supply', current_status: 'OPEN',
    created_at: '2026-12-15T12:00:00Z', description: 'Tap is broken.', language_code: 'en', priority: null,
    incident_area_id: 8, area_label: 'Synthetic Ward', summary: 'Repair the public tap.', department_name: 'Water Department',
    officer_name: 'Officer Example', officer_designation: 'Field Officer', officer_public_email: 'officer@example.gov',
    routing_state: 'ASSIGNED', routing_reason: null, status_history: [], processing_status: 'COMPLETED' };
  await mockIdentityAndGrievances(page, () => undefined, 'en', () => assigned);
  await page.goto('/citizen', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await page.getByRole('button', { name: 'Type', exact: true }).click();
  await page.getByLabel('What happened?').fill('Synthetic tap repair request.');
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await expect(page.getByText('Repair the public tap.')).toBeVisible();
  await expect(page.getByText('Synthetic Ward')).toBeVisible();
  await expect(page.getByText('Water Department')).toBeVisible();
  await expect(page.getByText('Officer Example')).toBeVisible();
  await expect(page.getByText('Field Officer')).toBeVisible();
  await expect(page.getByText('officer@example.gov')).toBeVisible();
  await expect(page.getByText('Processing complete')).toBeVisible();
  await expect(page.getByText('Routing status: Assigned')).toBeVisible();
  await expect(page.getByText('Processing status: Processing complete')).toBeVisible();
});

test('polls immediately, retries temporary failures and stops without an extra fetch on terminal status', async ({ page }) => {
  let detailCalls = 0;
  const responses: (RequestBody | null)[] = [null,
    { ticket_id: 75, ticket_number: 'FZU-75', title: null, current_status: 'OPEN', created_at: '2026-12-15T12:00:00Z', description: null, language_code: 'en', priority: null, incident_area_id: null, area_label: null, summary: null, department_name: null, officer_name: null, officer_designation: null, officer_public_email: null, routing_state: 'PENDING', routing_reason: null, status_history: [], processing_status: 'PENDING' },
    { ticket_id: 75, ticket_number: 'FZU-75', title: null, current_status: 'OPEN', created_at: '2026-12-15T12:00:00Z', description: null, language_code: 'en', priority: null, incident_area_id: null, area_label: null, summary: null, department_name: null, officer_name: null, officer_designation: null, officer_public_email: null, routing_state: 'PENDING', routing_reason: null, status_history: [], processing_status: 'RUNNING' },
    { ticket_id: 75, ticket_number: 'FZU-75', title: null, current_status: 'OPEN', created_at: '2026-12-15T12:00:00Z', description: null, language_code: 'en', priority: null, incident_area_id: null, area_label: null, summary: null, department_name: null, officer_name: null, officer_designation: null, officer_public_email: null, routing_state: 'ASSIGNED', routing_reason: null, status_history: [], processing_status: 'COMPLETED' },
  ];
  await mockIdentityAndGrievances(page, () => undefined, 'en', () => responses[Math.min(detailCalls++, responses.length - 1)]);
  await page.goto('/citizen', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await page.getByRole('button', { name: 'Type', exact: true }).click();
  await page.getByLabel('What happened?').fill('Synthetic polling request.');
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await expect(page.getByText('FZU-75')).toBeVisible();
  await expect.poll(() => detailCalls).toBe(1);
  await page.waitForTimeout(5200);
  await expect(page.getByText('Processing is pending')).toBeVisible();
  expect(detailCalls).toBe(2);
  await page.waitForTimeout(250);
  expect(detailCalls).toBe(2);
  await page.waitForTimeout(5200);
  await expect(page.getByText('Processing is underway')).toBeVisible();
  expect(detailCalls).toBe(3);
  await page.waitForTimeout(5200);
  await expect(page.getByText('Processing complete')).toBeVisible();
  await expect(page.getByText('Routing status: Assigned')).toBeVisible();
  expect(detailCalls).toBe(4);
  await page.waitForTimeout(5200);
  expect(detailCalls).toBe(4);
});

test('citizen sees backend human-review reason without fabricated assignee', async ({ page }) => {
  const review = { ticket_id: 75, ticket_number: 'FZU-75', title: null, current_status: 'OPEN',
    created_at: '2026-12-15T12:00:00Z', description: null, language_code: 'en', priority: null,
    incident_area_id: null, area_label: null, summary: 'Needs review.', department_name: null,
    officer_name: null, officer_designation: null, officer_public_email: null,
    routing_state: 'PENDING', routing_reason: 'Human review required', status_history: [], processing_status: 'COMPLETED' };
  await mockIdentityAndGrievances(page, () => undefined, 'en', () => review);
  await page.goto('/citizen', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await page.getByRole('button', { name: 'Type', exact: true }).click();
  await page.getByLabel('What happened?').fill('Synthetic review request.');
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await expect(page.getByText('Human review required')).toBeVisible();
  await expect(page.getByText('Officer Example')).toHaveCount(0);
  await expect(page.getByText('Officer assignment is pending')).toBeVisible();
});

test('citizen records and submits Telugu voice audio directly', async ({ page }) => {
  let submitted: RequestBody | undefined;
  await mockIdentityAndGrievances(page, (body) => { submitted = body; }, 'te');

  await page.goto('/citizen', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Submit grievance|ఫిర్యాదు సమర్పించండి/ }).click();
  await page.getByRole('button').filter({ hasText: /ಮాట్లాడండి|మాట్లాడండి/ }).click();
  await page.getByRole('button').filter({ hasText: /రికార్డింగ్ ప్రారంభించండి/ }).click();
  await expect(page.getByRole('button').filter({ hasText: /రికార్డింగ్ ఆపండి/ })).toBeVisible();
  await page.waitForTimeout(800);
  await page.getByRole('button').filter({ hasText: /రికార్డింగ్ ఆపండి/ }).click();
  const submitButton = page.getByRole('button').last();
  await expect(submitButton).toBeEnabled();
  await submitButton.click();

  await expect(page.getByText('FZU-75')).toBeVisible();
  expect(submitted).toMatchObject({ input_mode: 'VOICE', language: 'te', source_channel: 'WEB',
    audio_format: 'webm' });
  expect(submitted).not.toHaveProperty('external_ai_consent');
  expect(typeof submitted?.idempotency_key).toBe('string');
  expect(typeof submitted?.audio_base64).toBe('string');
  expect((submitted?.audio_base64 as string).length).toBeGreaterThan(0);
});

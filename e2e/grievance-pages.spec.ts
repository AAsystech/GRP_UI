import { expect, test } from '@playwright/test';

test('citizen grievance draft uses consented AI, database geography and connected submission/history APIs', async ({ page }) => {
  const submitted: Record<string, unknown>[] = [];
  let speechRequest: Record<string, unknown> | undefined;
  const consentText = 'I agree to send this grievance text or recording to our configured AI service to help understand, route and plan the case. My original grievance is still registered as written.';
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body,
      headers: { 'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082', 'Access-Control-Allow-Credentials': 'true' } });
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204,
      headers: { 'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Credentials': 'true' } });
    if (path.endsWith('/runtime/status')) return json({ api: 'ready', database: 'ready', liquibase: 'tracking', workflow: 'ready', provider: 'openrouter', content_ai: 'ready' });
    if (path.endsWith('/identity/me')) return json({ user_id: 42, first_name: 'Synthetic', last_name: 'Citizen',
      preferred_language: 'en', address_line1: 'Test address', address_line2: null, postal_code: '500001',
      country_id: 1, state_area_id: 1, district_area_id: 2, sub_district_area_id: 3, local_body_area_id: 4,
      city_area_id: 5, email: null, email_verified: false });
    if (path.endsWith('/geography/search')) return json([{ area_id: 5, country_id: 1, parent_area_id: 4,
      area_kind: 'VILLAGE', label: 'Synthetic Village', parent_path: 'Synthetic State / Test District / Synthetic Village', official_code: null }]);
    if (path.endsWith('/ai/intake/understanding')) {
      const body = route.request().postDataJSON();
      expect(body.text.toLowerCase()).toContain('synthetic public park tap');
      expect(body.external_ai_consent).toBe(true);
      return json({ language: 'en', subject: 'Park water tap', summary: 'The public park tap is not working.',
        clarification_question: 'When did you first notice this?', uncertainty: null, issue_category_id: null,
        location_query: 'Synthetic Village', location_candidate_ids: [5], priority_recommendation: null,
        related_ticket_ids: [], draft_id: '123e4567-e89b-42d3-a456-426614174000',
        transcript: 'Synthetic public park tap is not working.', location_matches: [] });
    }
    if (path.endsWith('/ai/speech')) {
      speechRequest = route.request().postDataJSON();
      return route.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082',
        'Access-Control-Allow-Credentials': 'true', 'Content-Type': 'audio/mpeg' }, body: 'synthetic-audio' });
    }
    if (path.endsWith('/grievances') && route.request().method() === 'POST') {
      submitted.push(route.request().postDataJSON());
      return json({ ticket_id: 75, ticket_number: 'FZU-75', created: true, status: 'OPEN', routing_state: 'PENDING_ROUTING' });
    }
    if (path.endsWith('/grievances')) return json([{ ticket_id: 75, ticket_number: 'FZU-75', title: 'Park water tap',
      current_status: 'OPEN', created_at: '2026-12-13T12:00:00', description: 'Synthetic public park tap is not working.',
      language_code: 'en', priority: null, incident_area_id: 5, area_label: 'Synthetic Village',
      summary: 'The public park tap is not working.', department_name: null, officer_name: null,
      officer_designation: null, officer_public_email: null, routing_state: 'PENDING_ROUTING',
      routing_reason: 'PENDING_AI_PROCESSING', status_history: [] }]);
    return json({ detail: 'unexpected' }, 404);
  });

  await page.goto('/new-grievance');
  await page.getByRole('button', { name: 'Type', exact: true }).click();
  await page.getByLabel('What happened?').fill('Synthetic public park tap is not working.');
  await page.getByRole('checkbox', { name: consentText }).click();
  await page.getByRole('button', { name: 'Understand with AI' }).click();
  await expect(page.getByLabel('Suggested summary — review and edit')).toHaveValue('The public park tap is not working.');
  const listenToSummary = page.getByRole('button', { name: 'Listen to summary' });
  const aiConsent = page.getByRole('checkbox', { name: consentText });
  await aiConsent.click();
  await expect(listenToSummary).toBeDisabled();
  expect(speechRequest).toBeUndefined();
  await aiConsent.click();
  await expect(listenToSummary).toBeEnabled();
  await listenToSummary.click();
  await expect.poll(() => speechRequest).toMatchObject({ text: 'The public park tap is not working.', language: 'en', external_ai_consent: true });
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('button', { name: /Synthetic Village/ }).click();
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await expect(page.getByText('FZU-75')).toBeVisible();
  expect(submitted[0]).toMatchObject({ title: 'Park water tap', description: 'Synthetic public park tap is not working.',
    language: 'en', incident_area_id: 5, source_channel: 'WEB', input_mode: 'TEXT', external_ai_consent: true,
    ai_draft_id: '123e4567-e89b-42d3-a456-426614174000' });
  expect(typeof submitted[0].idempotency_key).toBe('string');
  await page.getByRole('button', { name: 'My grievances' }).click();
  await expect(page.getByText('FZU-75')).toBeVisible();
  await page.getByRole('button', { name: /FZU-75/ }).click();
  await expect(page.getByText('Synthetic public park tap is not working.')).toBeVisible();
});

test('Telugu citizen records, previews and submits a synthetic voice grievance', async ({ page }) => {
  let voiceRequest: Record<string, unknown> | undefined;
  let grievanceRequest: Record<string, unknown> | undefined;
  let apiOrigin = 'http://127.0.0.1:8082';
  const json = (body: unknown, status = 200) => ({ status, json: body,
    headers: { 'Access-Control-Allow-Origin': apiOrigin, 'Access-Control-Allow-Credentials': 'true' } });
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url()); const path = url.pathname;
    apiOrigin = route.request().headers().origin ?? apiOrigin;
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204,
      headers: { 'Access-Control-Allow-Origin': apiOrigin, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Credentials': 'true' } });
    if (path.endsWith('/runtime/status')) return route.fulfill(json({ api: 'ready', database: 'ready', liquibase: 'tracking', workflow: 'ready', provider: 'openrouter', content_ai: 'ready' }));
    if (path.endsWith('/identity/me')) return route.fulfill(json({ user_id: 42, first_name: 'Synthetic', last_name: 'Citizen',
      preferred_language: 'te', address_line1: 'Test address', address_line2: null, postal_code: '500001', country_id: 1,
      state_area_id: 1, district_area_id: 2, sub_district_area_id: 3, local_body_area_id: 4, city_area_id: 5,
      email: null, email_verified: false }));
    if (path.endsWith('/ai/intake/voice')) {
      voiceRequest = route.request().postDataJSON();
      return route.fulfill(json({ language: 'te', subject: 'తాగునీటి పైపు సమస్య', summary: 'ఉద్యానవనంలోని తాగునీటి పైపు పనిచేయడం లేదు.',
        clarification_question: null, uncertainty: null, issue_category_id: null, location_query: 'Synthetic Village',
        location_candidate_ids: [5], priority_recommendation: null, related_ticket_ids: [],
        draft_id: '123e4567-e89b-42d3-a456-426614174001', transcript: 'కృత్రిమ ఉద్యానవనంలో తాగునీటి పైపు పనిచేయడం లేదు.', location_matches: [] }));
    }
    if (path.endsWith('/geography/search')) return route.fulfill(json([{ area_id: 5, country_id: 1, parent_area_id: 4,
      area_kind: 'VILLAGE', label: 'Synthetic Village', parent_path: 'Synthetic State / Test District / Synthetic Village', official_code: null }]));
    if (path.endsWith('/grievances') && route.request().method() === 'POST') {
      grievanceRequest = route.request().postDataJSON();
      return route.fulfill(json({ ticket_id: 76, ticket_number: 'FZU-76', created: true, status: 'OPEN', routing_state: 'PENDING_ROUTING' }));
    }
    return route.fulfill(json({ detail: 'unexpected' }, 404));
  });

  await page.goto('/new-grievance');
  await page.context().grantPermissions(['microphone'], { origin: new URL(page.url()).origin });
  await expect(page.getByRole('button', { name: 'తెలుగు' })).toBeVisible();
  await page.getByRole('button', { name: 'మాట్లాడండి', exact: true }).click();
  const consent = page.getByRole('checkbox');
  await expect(consent).toBeVisible();
  await consent.click();
  await page.getByRole('button', { name: 'రికార్డింగ్ ప్రారంభించండి' }).click();
  await expect(page.getByRole('button', { name: /రికార్డింగ్ ఆపండి/ })).toBeVisible();
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: /రికార్డింగ్ ఆపండి/ }).click();
  await page.getByRole('button', { name: 'ఈ రికార్డింగ్‌తో కొనసాగండి' }).click();
  await expect.poll(() => voiceRequest).toBeDefined();
  expect(voiceRequest).toMatchObject({ audio_format: 'webm', language: 'te', external_ai_consent: true });
  expect(typeof voiceRequest?.audio_base64).toBe('string');
  expect((voiceRequest?.audio_base64 as string).length).toBeGreaterThan(0);
  await expect(page.getByLabel('లిప్యంతరీకరణను పరిశీలించండి')).toHaveValue('కృత్రిమ ఉద్యానవనంలో తాగునీటి పైపు పనిచేయడం లేదు.');
  await page.getByRole('button', { name: 'వెతకండి', exact: true }).click();
  await page.getByRole('button', { name: /Synthetic Village/ }).click();
  await page.getByRole('button', { name: 'ఫిర్యాదు సమర్పించండి' }).click();
  await expect(page.getByText('FZU-76')).toBeVisible();
  expect(grievanceRequest).toMatchObject({ input_mode: 'VOICE', language: 'te', incident_area_id: 5,
    external_ai_consent: true, ai_draft_id: '123e4567-e89b-42d3-a456-426614174001' });
});

test('citizen clarification answers remain linked to one AI question and are confirmed in the saved report', async ({ page }) => {
  const intakeRequests: Record<string, unknown>[] = [];
  let grievanceRequest: Record<string, unknown> | undefined;
  let apiOrigin = 'http://127.0.0.1:8082';
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url()); const path = url.pathname;
    apiOrigin = route.request().headers().origin ?? apiOrigin;
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body,
      headers: { 'Access-Control-Allow-Origin': apiOrigin, 'Access-Control-Allow-Credentials': 'true' } });
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204,
      headers: { 'Access-Control-Allow-Origin': apiOrigin, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Credentials': 'true' } });
    if (path.endsWith('/runtime/status')) return json({ api: 'ready', database: 'ready', liquibase: 'tracking', workflow: 'ready', provider: 'openrouter', content_ai: 'ready' });
    if (path.endsWith('/identity/me')) return json({ user_id: 43, first_name: 'Synthetic', last_name: 'Citizen',
      preferred_language: 'en', address_line1: 'Synthetic address', address_line2: null, postal_code: '500001',
      country_id: 1, state_area_id: 1, district_area_id: 2, sub_district_area_id: 3, local_body_area_id: 4,
      city_area_id: 5, email: null, email_verified: false });
    if (path.endsWith('/ai/intake/understanding')) {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      intakeRequests.push(body);
      const first = intakeRequests.length === 1;
      return json({ language: 'en', subject: first ? 'Park water tap' : 'Water supply interruption',
        summary: first ? 'The public park tap is not working.' : 'A public park water tap has been out since yesterday.',
        clarification_question: first ? 'When did you first notice this?' : null, uncertainty: null,
        issue_category_id: null, location_query: null, location_candidate_ids: [], priority_recommendation: null,
        related_ticket_ids: [], draft_id: first ? '123e4567-e89b-42d3-a456-426614174010' : '123e4567-e89b-42d3-a456-426614174011',
        transcript: 'Synthetic public park tap is not working.', location_matches: [] });
    }
    if (path.endsWith('/grievances') && route.request().method() === 'POST') {
      grievanceRequest = route.request().postDataJSON();
      return json({ ticket_id: 77, ticket_number: 'FZU-77', created: true, status: 'OPEN', routing_state: 'PENDING_LOCATION' });
    }
    return json({ detail: 'unexpected' }, 404);
  });

  await page.goto('/new-grievance');
  await page.getByRole('button', { name: 'Type', exact: true }).click();
  await page.getByLabel('What happened?').fill('Synthetic public park tap is not working.');
  await page.getByRole('checkbox', { name: /I agree to send this grievance text/ }).click();
  await page.getByRole('button', { name: 'Understand with AI' }).click();
  await expect(page.getByRole('heading', { name: 'When did you first notice this?' })).toBeVisible();
  await page.getByLabel('Your answer (optional)').fill('It stopped working yesterday.');
  await page.getByRole('button', { name: 'Answer and continue' }).click();
  await expect.poll(() => intakeRequests.length).toBe(2);
  expect(intakeRequests[1]).toMatchObject({
    text: 'Synthetic public park tap is not working.',
    clarification_history: [{ question: 'When did you first notice this?', answer: 'It stopped working yesterday.' }],
    external_ai_consent: true,
  });
  await page.getByLabel('Title').fill('Citizen corrected title');
  await page.getByLabel(/Suggested summary/).fill('Citizen confirmed the public tap stopped yesterday.');
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await expect(page.getByText('FZU-77')).toBeVisible();
  expect(grievanceRequest).toMatchObject({
    title: 'Citizen corrected title',
    description: 'Synthetic public park tap is not working.\n\nClarification question: When did you first notice this?\nCitizen answer: It stopped working yesterday.',
    confirmed_summary: 'Citizen confirmed the public tap stopped yesterday.',
    ai_draft_id: '123e4567-e89b-42d3-a456-426614174011',
  });
});

import { expect, test } from '@playwright/test';

test('citizen grievance draft uses AI suggestions, database geography and backend submission/history APIs', async ({ page }) => {
  const areas = [
    { id: 100, kind: 'COUNTRY', label: 'India' },
    { id: 1, kind: 'STATE', label: 'Synthetic State' },
    { id: 2, kind: 'DISTRICT', label: 'Synthetic District' },
    { id: 3, kind: 'SUB_DISTRICT', label: 'Synthetic Mandal' },
    { id: 4, kind: 'LOCAL_BODY', label: 'Synthetic Local Body' },
    { id: 5, kind: 'VILLAGE', label: 'Synthetic Village' },
  ];
  const submitted: Record<string, unknown>[] = [];
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body,
      headers: { 'Access-Control-Allow-Origin': route.request().headers().origin ?? 'http://127.0.0.1:8082', 'Access-Control-Allow-Credentials': 'true' } });
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204,
      headers: { 'Access-Control-Allow-Origin': 'http://127.0.0.1:8082', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Credentials': 'true' } });
    if (path.endsWith('/identity/me')) return json({ user_id: 42, first_name: 'Synthetic', last_name: 'Citizen',
      preferred_language: 'en', address_line1: 'Test address', address_line2: null, postal_code: '500001',
      country_id: 1, state_area_id: 1, district_area_id: 2, sub_district_area_id: 3, local_body_area_id: 4,
      city_area_id: 5, email: null, email_verified: false });
    if (path.endsWith('/geography/countries')) return json([{ id: 1, code: 'IN', label: 'India' }]);
    if (path.endsWith('/geography/areas')) {
      const parent = url.searchParams.get('parent_id');
      const next = parent === null ? areas[0] : areas[areas.findIndex((item) => item.id === Number(parent)) + 1];
      return json(next ? [{ id: next.id, country_id: 1, parent_id: parent === null ? null : Number(parent), kind: next.kind, label: next.label }] : []);
    }
    if (path.endsWith('/ai/intake/understanding')) {
      const body = route.request().postDataJSON();
      expect(body.text.toLowerCase()).toContain('synthetic public park tap');
      return json({ language: 'en', subject: 'Park water tap', summary: 'The public park tap is not working.',
        clarification_question: 'When did you first notice this?', uncertainty: null });
    }
    if (path.endsWith('/grievances') && route.request().method() === 'POST') {
      submitted.push(route.request().postDataJSON());
      return json({ ticket_id: 75, ticket_number: 'FZU-75', created: true, status: 'OPEN' });
    }
    if (path.endsWith('/grievances')) return json([{ ticket_id: 75, ticket_number: 'FZU-75', title: 'Park water tap',
      current_status: 'OPEN', created_at: '2026-12-13T12:00:00', description: 'Synthetic public park tap is not working.',
      language_code: 'en', incident_area_id: 5, area_label: 'Synthetic Village' }]);
    return json({ detail: 'unexpected' }, 404);
  });

  await page.goto('/new-grievance');
  await page.getByLabel('What happened?').fill('Synthetic public park tap is not working.');
  await page.getByRole('button', { name: 'Help me understand this with AI' }).click();
  await expect(page.getByText('The public park tap is not working.')).toBeVisible();
  await page.getByRole('button', { name: 'Choose country' }).click();
  for (const label of ['India', 'Synthetic State', 'Synthetic District', 'Synthetic Mandal', 'Synthetic Local Body', 'Synthetic Village']) {
    await page.getByRole('button', { name: label, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Submit grievance' }).click();
  await expect(page.getByText('FZU-75')).toBeVisible();
  expect(submitted[0]).toMatchObject({ title: 'Park water tap', description: 'Synthetic public park tap is not working.', language: 'en', incident_area_id: 5, source_channel: 'WEB' });
  expect(typeof submitted[0].idempotency_key).toBe('string');
  await page.getByRole('button', { name: 'My grievances' }).click();
  await expect(page.getByText('FZU-75')).toBeVisible();
  await page.getByRole('button', { name: /FZU-75/ }).click();
  await expect(page.getByText('Synthetic public park tap is not working.')).toBeVisible();
});

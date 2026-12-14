import { expect, test } from '@playwright/test';

test('submits synthetic input through the live GRP backend', async ({ page }) => {
  await page.goto('/dev-demo');
  await expect(page.getByText('PostgreSQL: ready')).toBeVisible();
  await expect(page.getByText('Liquibase: tracking')).toBeVisible();
  await page.getByLabel('Description').fill('Water supply is interrupted on our street');
  await page.getByRole('button', { name: 'Preview request' }).click();
  await expect(page.getByText('Needs human review')).toBeVisible();
  await expect(page.getByText('Official grievance created: No')).toBeVisible();
  await expect(page.getByText('Suggested category: water')).toBeVisible();
});

test('refreshes runtime status after the backend becomes unavailable', async ({ page }) => {
  let requests = 0;
  await page.route('**/api/v1/runtime/status', async (route) => {
    requests += 1;
    if (requests === 1) {
      await route.fulfill({ json: { api: 'ready', database: 'ready', liquibase: 'tracking', workflow: 'ready', provider: 'deterministic-mock' } });
    } else {
      await route.abort();
    }
  });
  await page.goto('/dev-demo');
  await expect(page.getByText('Backend: ready')).toBeVisible();
  await expect(page.getByText('Backend: unavailable')).toBeVisible({ timeout: 12000 });
});

test('transports Telugu input through the live GRP backend', async ({ page }) => {
  await page.goto('/dev-demo');
  await page.getByRole('button', { name: 'తెలుగు' }).click();
  await page.getByLabel('Description').fill('మా గ్రామంలో నీటి సరఫరా లేదు');
  await page.getByRole('button', { name: 'Preview request' }).click();
  await expect(page.getByText('Needs human review')).toBeVisible();
  await expect(page.getByText(/సరఫరా/).last()).toBeVisible();
});

test('shows a useful error when the backend is unavailable', async ({ page }) => {
  await page.route('**/api/v1/runtime/workflow', (route) => route.abort());
  await page.goto('/dev-demo');
  await page.getByLabel('Description').fill('Synthetic road damage example');
  await page.getByRole('button', { name: 'Preview request' }).click();
  await expect(page.getByRole('alert')).toContainText('service is unavailable');
});

import { expect, test } from '@playwright/test';

test('citizen tracks an assigned persistent grievance and receives only public updates', async ({ page }) => {
  test.setTimeout(60_000);
  const session = process.env.GRP_TEST_CITIZEN_SESSION_TOKEN;
  const ticketNumber = process.env.GRP_TEST_CITIZEN_TICKET_NUMBER;
  const publicUpdate = process.env.GRP_TEST_PUBLIC_UPDATE;
  const internalUpdate = process.env.GRP_TEST_INTERNAL_UPDATE;
  test.skip(!session || !ticketNumber || !publicUpdate || !internalUpdate,
    'Run through GRP_AIENGINE/scripts/test-persistent-citizen-tracking.py.');
  if (!session || !ticketNumber || !publicUpdate || !internalUpdate) return;

  await page.context().addCookies([{ name: 'grp_session', value: session, domain: 'localhost', path: '/',
    httpOnly: true, secure: false, sameSite: 'Strict' }]);
  await page.goto('/my-grievances', { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await expect(page.getByRole('heading', { name: 'My grievances' })).toBeVisible();
  await expect(page.getByText(`Reference: ${ticketNumber}`, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(ticketNumber) }).click();
  await expect(page.getByText('Rural Water Supply', { exact: true })).toBeVisible();
  await expect(page.getByText('Assigned officer', { exact: true })).toBeVisible();
  await expect(page.getByText('In progress', { exact: false }).last()).toBeVisible();

  await page.getByRole('button', { name: 'Messages' }).click();
  await expect(page.getByRole('heading', { name: 'Messages' })).toBeVisible();
  await expect(page.getByText(publicUpdate, { exact: true })).toBeVisible();
  await expect(page.getByText(internalUpdate, { exact: true })).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(publicUpdate, { exact: true })).toBeVisible();
  await expect(page.getByText(internalUpdate, { exact: true })).toHaveCount(0);
});

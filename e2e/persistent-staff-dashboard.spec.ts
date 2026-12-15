import { expect, test } from '@playwright/test';

test('a synthetic authorized officer sees the assigned persistent case and approved plan', async ({ page }) => {
  const session = process.env.GRP_TEST_STAFF_SESSION_TOKEN;
  const ticketId = process.env.GRP_TEST_STAFF_TICKET_ID;
  const ticketNumber = process.env.GRP_TEST_STAFF_TICKET_NUMBER;
  test.skip(!session || !ticketId || !ticketNumber,
    'Run through GRP_AIENGINE/scripts/test-persistent-ui-submission.py.');
  if (!session || !ticketId || !ticketNumber) return;

  await page.context().addCookies([{ name: 'grp_session', value: session, domain: 'localhost', path: '/',
    httpOnly: true, secure: false, sameSite: 'Strict' }]);
  await page.goto('/staff');
  await expect(page.getByRole('heading', { name: 'Staff workspace' })).toBeVisible();
  await expect(page.getByText(`Reference: ${ticketNumber}`, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(ticketNumber) }).click();
  await expect(page.getByText(`Reference: ${ticketNumber}`, { exact: true }).last()).toBeVisible();
  await expect(page.getByText('Status: In progress', { exact: true }).last()).toBeVisible();
  await expect(page.getByText('Approved', { exact: true }).last()).toBeVisible();
  await page.reload();
  await expect(page.getByText(`Reference: ${ticketNumber}`, { exact: true }).last()).toBeVisible();
});

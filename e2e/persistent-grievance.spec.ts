import { expect, test } from '@playwright/test';

test('synthetic grievance persists from the UI through the running API and survives reload', async ({ page }) => {
  const session = process.env.GRP_TEST_SESSION_TOKEN;
  const marker = process.env.GRP_TEST_CASE_MARKER;
  test.skip(!session || !marker, 'Run through GRP_AIENGINE/scripts/test-persistent-ui-submission.py.');
  if (!session || !marker) return;

  await page.context().addCookies([{ name: 'grp_session', value: session, domain: 'localhost', path: '/',
    httpOnly: true, secure: false, sameSite: 'Strict' }]);
  await page.goto('/new-grievance');
  await expect(page.getByRole('button', { name: 'Type', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Type', exact: true }).click();
  const narrative = `SYNTHETIC UI acceptance ${marker}: a public light at the synthetic test facility is not working.`;
  await page.getByLabel('What happened?').fill(narrative);
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Add photo or document (optional)' }).click(),
  ]);
  await fileChooser.setFiles('e2e/fixtures/synthetic-proof.png');
  await expect(page.getByText('synthetic-proof.png')).toBeVisible();
  await page.getByRole('button', { name: 'Submit grievance' }).click();

  const reference = page.getByText(/^FZU-\d+$/);
  await expect(reference).toBeVisible({ timeout: 20_000 });
  const ticketNumber = (await reference.textContent())?.trim();
  expect(ticketNumber).toMatch(/^FZU-\d+$/);
  await expect(page.getByText('Waiting for incident location confirmation')).toBeVisible();
  await page.getByRole('button', { name: 'My grievances' }).click();
  await expect(page.getByText(`Reference: ${ticketNumber}`, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(ticketNumber!) }).click();
  await expect(page.getByText(narrative)).toBeVisible();

  await page.reload();
  await expect(page.getByText(`Reference: ${ticketNumber}`, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(ticketNumber!) }).click();
  await expect(page.getByText(narrative)).toBeVisible();
});

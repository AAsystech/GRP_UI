import { expect, test } from '@playwright/test';

test('registration geography follows the seeded database and survives a language change', async ({ page }) => {
  await page.goto('/signin');
  await page.getByRole('button', { name: 'New citizen? Register' }).click();
  await page.getByLabel('First name').fill('Synthetic');
  await page.getByRole('button', { name: 'Choose country' }).click();
  await page.getByRole('button', { name: 'India', exact: true }).click();
  await page.getByRole('button', { name: 'Andhra Pradesh', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Alluri Sitharama Raju', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'తెలుగు', exact: true }).click();
  await expect(page.getByLabel('మొదటి పేరు')).toHaveValue('Synthetic');
  await expect(page.getByRole('button', { name: 'Alluri Sitharama Raju', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'మొబైల్ నంబర్‌ను ధృవీకరించండి' })).toBeVisible();
});

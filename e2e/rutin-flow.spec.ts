import { expect, test } from '@playwright/test';

test('alur harian lengkap rutin. pada viewport mobile', async ({ page }) => {
  await page.goto('/');

  // Onboarding
  await expect(page.getByText('Bangun ritme')).toBeVisible();
  await page.getByRole('button', { name: 'Mulai' }).click();

  // Hari Ini & 1-tap check-in
  await expect(page.getByRole('heading', { name: 'Hari Ini' })).toBeVisible();
  await page.getByRole('button', { name: /Tandai selesai Minum Air 2L/i }).click();
  await expect(page.getByRole('button', { name: /Batalkan selesai Minum Air 2L/i })).toBeVisible();

  // Timeline
  await page.getByRole('button', { name: 'Timeline' }).click();
  await expect(page.getByRole('heading', { name: 'Timeline' })).toBeVisible();

  // Statistik
  await page.getByRole('button', { name: 'Statistik' }).click();
  await expect(page.getByRole('heading', { name: 'Statistik' })).toBeVisible();

  // Profil
  await page.getByRole('button', { name: 'Profil' }).click();
  await expect(page.getByRole('heading', { name: 'Profil & Widget' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Jeda & Arsip/i })).toHaveCount(0);
});

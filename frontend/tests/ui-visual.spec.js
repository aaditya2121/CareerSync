import { test, expect } from '@playwright/test';

test('landing visual baseline', async ({ page }) => {
  await page.goto('/');
  await page.setViewportSize({ width: 1440, height: 1024 });
  await expect(page).toHaveScreenshot('landing-page.png', { fullPage: true });
});

test('login visual baseline', async ({ page }) => {
  await page.goto('/login');
  await page.setViewportSize({ width: 1366, height: 900 });
  await expect(page).toHaveScreenshot('login-page.png', { fullPage: true });
});

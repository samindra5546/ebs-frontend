import { expect, test } from '@playwright/test';

test.describe('smoke', () => {
  test('dashboard loads for a signed-in user', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto('/');

    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByTestId('navbar')).toBeVisible();
    await expect(page.getByTestId('nav-menus')).toBeVisible();
    await expect(page.locator('.content-body')).toBeVisible();

    // Uncaught exceptions only - failed network calls on a shared dev
    // backend are too noisy to gate on here.
    expect(pageErrors, 'uncaught errors on the dashboard').toEqual([]);
  });

  test.describe('signed out', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('a protected route redirects to login', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(/\/login/);
      await expect(page.getByTestId('login-email')).toBeVisible();
    });
  });
});

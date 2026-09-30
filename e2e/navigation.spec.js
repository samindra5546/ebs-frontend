import { expect, test } from '@playwright/test';

import { openDashboard } from './support/ui.js';

// Odoo shell navigation, driven entirely through the nav-* / app-* /
// menu-search-* hooks. Read-only.

test.beforeEach(async ({ page }) => {
  await openDashboard(page);
});

test('menu search finds a screen and navigates to it', async ({ page }) => {
  await page.getByTestId('nav-menu-search').click();

  const search = page.getByTestId('menu-search');
  await expect(search).toBeVisible();
  await search.getByTestId('menu-search-input').fill('Branch');

  const result = search
    .getByTestId('menu-search-result')
    .filter({ hasText: /branch/i })
    .first();
  await expect(result).toBeVisible();
  await result.click();

  await expect(search).toBeHidden();
  await expect(page.getByTestId('cp-breadcrumb-current')).toBeVisible();
});

test('menu search reports when nothing matches', async ({ page }) => {
  await page.getByTestId('nav-menu-search').click();
  await page.getByTestId('menu-search-input').fill('zzz-no-such-menu-zzz');
  await expect(page.getByTestId('menu-search-empty')).toBeVisible();

  await page.getByTestId('menu-search-close').click();
  await expect(page.getByTestId('menu-search')).toBeHidden();
});

test('home menu opens the module grid and closes again', async ({ page }) => {
  await page.getByTestId('nav-app-grid-toggle').click();

  const grid = page.getByTestId('app-grid');
  await expect(grid).toBeVisible();
  await expect(grid.getByTestId(/^app-tile-/).first()).toBeVisible();

  await page.getByTestId('app-grid-close').click();
  await expect(grid).toBeHidden();
});

test('a navbar dropdown opens on hover and a leaf navigates', async ({ page }) => {
  // First root menu that owns a dropdown (a branch), whatever the module.
  const trigger = page.getByTestId('nav-menus').getByTestId(/^nav-menu-/).first();
  await trigger.hover();

  const leaf = page.getByRole('menu').getByTestId(/^nav-item-/).first();
  await expect(leaf).toBeVisible();

  // The id encodes the route, so we know where the click should land.
  const route = (await leaf.getAttribute('data-testid')).replace(/^nav-item-/, '');
  await leaf.click();
  await expect(page.getByTestId('control-panel')).toBeVisible();
  expect(route.length).toBeGreaterThan(0);
});

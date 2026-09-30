import { expect, test } from '@playwright/test';

import {
  field,
  fieldError,
  fillDate,
  openPage,
  rowAction,
  tableRows,
  waitForTable
} from './support/ui.js';

// Proves the Phase 1 hooks on real screens. Everything here is read-only: the
// one submit is an empty form that client-side validation stops before any
// request goes out.

test.describe('list page anatomy (Branch Setup)', () => {
  test.beforeEach(async ({ page }) => {
    await openPage(page, '/branch-setup');
    await waitForTable(page);
  });

  test('control panel, card header and table are addressable', async ({
    page
  }) => {
    await expect(page.getByTestId('cp-breadcrumb-current')).toBeVisible();
    await expect(page.getByTestId('card-header-title')).not.toBeEmpty();

    const rows = tableRows(page);
    await expect(rows.first()).toBeVisible();

    const firstRow = rows.first();
    await expect(firstRow.getByTestId('table-cell-sl')).toHaveText('1');
    await expect(firstRow.getByTestId('table-cell-branchCode')).not.toBeEmpty();
    await expect(rowAction(firstRow, 'update')).toBeVisible();
  });

  test('filter panel opens with its fields and closes again', async ({
    page
  }) => {
    await page.getByTestId('card-header-filter').click();

    const panel = page.getByTestId('filter-panel');
    await expect(panel).toBeVisible();
    await expect(panel.getByTestId(/^field-/).first()).toBeVisible();
    await expect(panel.getByTestId('filter-search')).toBeVisible();

    // `New` is hidden while filters are open - one primary action at a time.
    await expect(page.getByTestId('card-header-add')).toBeHidden();

    await page.getByTestId('card-header-filter').click();
    await expect(panel).toBeHidden();
    await expect(page.getByTestId('card-header-add')).toBeVisible();
  });

  test('add form opens in a modal and reports required-field errors', async ({
    page
  }) => {
    await page.getByTestId('card-header-add').click();

    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();
    await expect(field(modal, 'name')).toBeVisible();
    await expect(field(modal, 'branchCode')).toBeVisible();

    // Nothing filled in -> yup blocks the submit client-side.
    await modal.locator('button[type="submit"]').first().click();
    await expect(fieldError(modal, 'name')).toBeVisible();

    // The card header's own Close sits behind the modal's static backdrop, so
    // - exactly as for a user - the form is closed from inside the modal.
    await modal.getByTestId('form-close').click();
    await expect(modal).toBeHidden();
  });
});

test('report previews into a DataTable (Customer Wise Balance)', async ({
  page
}) => {
  await openPage(page, '/customer-wise-balance');

  // The table is mounted on load but sits in a collapsed accordion section
  // until the report is previewed - so drive it like a user would.
  const table = page.getByTestId('datatable');
  await expect(table).toBeAttached();
  await expect(table).toBeHidden();

  // GL and customer default to "all"; the dates only LOOK filled (today's date
  // is the placeholder), so set them. Month-to-date keeps it inside any open
  // financial period.
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  await fillDate(page, 'fromDate', monthStart);
  await fillDate(page, 'toDate', today);

  await page.getByRole('button', { name: 'Preview' }).click();

  await expect(table).toBeVisible();
  await waitForTable(table);
});

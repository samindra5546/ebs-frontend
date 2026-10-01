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

// A deployed environment (stage especially) can be slow on BOTH the filter's
// dropdown lookups and the report itself, and either one fails this test as a
// bare "datatable hidden":
//   - clicking Preview before the GL / Customers defaults arrived left both
//     fields empty, validation blocked the submit, and no request went out;
//   - the results section only opens in the report's onSuccess, so a report
//     slower than the 10s expect timeout looked exactly the same.
// Each wait below is on the real signal, with its own failure message.
const SLOW_DATA_TIMEOUT = 45_000;
// What both multiselects (rmsc for GL, AccCustomMultiselect for Customers)
// render once something is selected. Asserted positively: while loading the
// customer control shows only a spinner, so "no empty placeholder" would pass
// too early.
const HAS_SELECTION = /All are selected|selected out of/i;

test('report previews into a DataTable (Customer Wise Balance)', async ({
  page
}) => {
  test.setTimeout(120_000);

  await openPage(page, '/customer-wise-balance');

  // The table is mounted on load but sits in a collapsed accordion section
  // until the report is previewed - so drive it like a user would.
  const table = page.getByTestId('datatable');
  await expect(table).toBeAttached();
  await expect(table).toBeHidden();

  // GL and Customers default to "all" - but only once their dropdown requests
  // have answered and the defaults have reached the form. Wait for the visible
  // selection rather than the network, so the render that applies it is
  // covered too. Still empty after the wait = genuinely no data in the branch.
  for (const [name, label] of [
    ['reconGlIds', 'GL'],
    ['accountIds', 'Customers']
  ]) {
    const multiselect = field(page, name);
    await expect(multiselect).toBeVisible();
    await expect(
      multiselect,
      `${label} never got its default "all" selection - its dropdown request is slow or returned nothing`
    ).toContainText(HAS_SELECTION, { timeout: SLOW_DATA_TIMEOUT });
  }

  // Month-to-date keeps it inside any open financial period. (On the 1st of a
  // month this is a single-day range.)
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  await fillDate(page, 'fromDate', monthStart);
  await fillDate(page, 'toDate', today);

  // Listen before clicking so a fast response is not missed. Summary is the
  // default report type; the Dr/Cr details variant shares the prefix.
  const reportResponse = page.waitForResponse(
    (response) =>
      /\/Report\/CustomerWiseBalance/.test(response.url()) &&
      response.request().method() === 'POST',
    { timeout: SLOW_DATA_TIMEOUT }
  );
  await page.getByRole('button', { name: 'Preview' }).click();

  const response = await reportResponse.catch(() => null);
  expect(
    response,
    'Preview sent no report request in time - check the filter for a validation error'
  ).not.toBeNull();
  if (!response.ok()) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `Report request failed: HTTP ${response.status()} ${body.slice(0, 300)}`
    );
  }

  await expect(table).toBeVisible();
  await waitForTable(table);
});

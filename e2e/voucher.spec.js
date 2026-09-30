import { expect, test } from '@playwright/test';

import {
  confirmDialog,
  dataTableRows,
  expandVoucher,
  openPage,
  selectFirstOption,
  voucherRows,
  vouchers,
  waitForTable
} from './support/ui.js';

// Voucher entry. No test here writes to the ledger: the only submit is one
// that client-side validation stops, and the single-voucher test only opens
// an existing voucher.

const VOUCHER_TYPE = (voucherIndex) =>
  `moduleWiseTransactions.${voucherIndex}.voucherCategoryId`;

test.describe('batch voucher', () => {
  test.beforeEach(async ({ page }) => {
    await openPage(page, '/batch-voucher');
    await expect(vouchers(page)).toHaveCount(1);
  });

  // The row table is blurred and inert until the voucher has a date AND a
  // type. The date defaults to today; the type has to be picked.
  const makeRowsEditable = async (page) => {
    await selectFirstOption(page, vouchers(page).first(), VOUCHER_TYPE(0));
  };

  test('rows can be added and removed', async ({ page }) => {
    await makeRowsEditable(page);
    const voucher = vouchers(page).first();
    const rows = voucherRows(voucher);

    await expect(rows).toHaveCount(1);
    await voucher.getByTestId('voucher-row-add').click();
    await expect(rows).toHaveCount(2);

    await rows.nth(1).getByTestId('voucher-row-remove').click();
    await expect(rows).toHaveCount(1);
  });

  test('the Account Details popup opens and confirms', async ({ page }) => {
    await makeRowsEditable(page);
    const row = voucherRows(vouchers(page).first()).first();

    await row.getByTestId('account-details').click();

    // Portalled to <body> - looked up from the page, not the row.
    const popup = page.getByTestId('account-details-popup');
    await expect(popup).toBeVisible();
    await popup.getByTestId('account-details-popup-confirm').click();
    await expect(popup).toBeHidden();
  });

  test('a voucher can be added to and removed from the batch', async ({ page }) => {
    await page.getByTestId('voucher-add').click();
    await expect(vouchers(page)).toHaveCount(2);

    const added = vouchers(page).nth(1);
    await expandVoucher(added);
    // The delete button lives inside the row table, which stays blurred and
    // inert until the voucher has a type - so even an untouched voucher needs
    // one picked before it can be removed.
    await selectFirstOption(page, added, VOUCHER_TYPE(1));
    await added.getByTestId('voucher-delete').click();
    await confirmDialog(page);
    await expect(vouchers(page)).toHaveCount(1);
  });

  test('submitting an empty voucher is stopped by validation', async ({ page }) => {
    await makeRowsEditable(page);
    await page.getByTestId('voucher-submit').click();

    // Some field-level error surfaces, and we never leave the screen.
    await expect(page.getByTestId(/-error$/).first()).toBeVisible();
    await expect(page).toHaveURL(/\/batch-voucher$/);
  });
});

test('single voucher: an unposted voucher opens for editing', async ({ page }) => {
  await openPage(page, '/voucher-list');

  // Unposted and Posted each render their own DataTable; only the active
  // tab's is visible.
  const table = page.getByTestId('datatable').filter({ visible: true });
  await waitForTable(table);
  test.skip(
    await table.getByTestId('table-empty').isVisible(),
    'No unposted vouchers in this environment to open.'
  );

  await dataTableRows(table).first().getByTestId('datatable-action-update').click();

  await expect(page).toHaveURL(/\/voucher-list\/[^/]+$/);
  await expect(page.getByTestId('voucher-rows')).toBeVisible();
  const firstRow = voucherRows(page).first();
  await expect(firstRow).toBeVisible();
  await expect(firstRow.getByTestId('account-details')).toBeVisible();
  await expect(page.getByTestId('voucher-submit')).toBeVisible();
});

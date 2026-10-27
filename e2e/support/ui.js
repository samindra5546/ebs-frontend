import { expect } from '@playwright/test';

// Thin helpers over the data-testid hooks in the shared components. Specs
// should reach for these rather than CSS classes, so a restyle can't break
// them. See the ID reference in README (E2E testing section).

// ---- navigation -----------------------------------------------------------

// Every authorised SCREEN renders the Odoo control panel, so it is a reliable
// "the route finished mounting" signal. The landing page (`/`) is the
// exception - it has no control panel - so use openDashboard for that.
export const openPage = async (page, path) => {
  await page.goto(path);
  await expect(page.getByTestId('control-panel')).toBeVisible();
};

export const openDashboard = async (page) => {
  await page.goto('/');
  await expect(page.getByTestId('navbar')).toBeVisible();
  await expect(page.getByTestId('nav-menus')).toBeVisible();
};

// ---- fields (CommonInputFields / CommonFilterFields) ----------------------

export const field = (scope, name) => scope.getByTestId(`field-${name}`);

export const fieldError = (scope, name) =>
  scope.getByTestId(`field-${name}-error`);

// Plain text / number / textarea fields.
export const fillField = async (scope, name, value) => {
  await field(scope, name)
    .locator('input:not([type="hidden"]), textarea')
    .first()
    .fill(String(value));
};

// react-select fields (searchableDropdown & co).
//
// Lists over 100 options are VIRTUALISED (react-window) - only rows in view
// exist in the DOM - so never try to scroll to an option. Type to filter it
// into view instead, then click it (works for short, fully rendered lists too). The menu is portalled to <body>, so it
// is looked up from the page, not from inside the field.
export const selectOption = async (page, scope, name, optionText) => {
  const control = field(scope, name).locator('.select__control');
  await control.click();
  await control.locator('input').fill(optionText);
  await page
    .locator('.select__menu .select__option', { hasText: optionText })
    .first()
    .click();
};

// For fields whose options are environment data you don't want to hardcode.
export const selectFirstOption = async (page, scope, name) => {
  await field(scope, name).locator('.select__control').click();
  await page.locator('.select__menu .select__option').first().click();
};

// rsuite date fields (AccDatePickerController, `canEdit`).
//
// Only Voucher/Batch Date carry a real default (today); every other date
// field starts empty and shows the "DD MMM YYYY" hint, so set dates
// explicitly. (Until 2026-09-30 the placeholder WAS today's date, which made
// empty fields look filled.)
//
// The input is a segmented mask that reformats on every keystroke:
//    `fill('01 Sep 2026')` leaves the raw "dd MMM yyyy" pattern, and typing
//    the formatted text char by char garbles it. Typing the DIGITS dd MM yyyy
//    from the first segment is what the mask accepts.
export const fillDate = async (scope, name, date) => {
  const d = date instanceof Date ? date : new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  const digits = `${pad(d.getDate())}${pad(d.getMonth() + 1)}${d.getFullYear()}`;
  const input = field(scope, name).locator('input').first();
  await input.click();
  await input.press('Home');
  await input.pressSequentially(digits, { delay: 20 });
};

// ---- tables (CommonTable / DataTable) -------------------------------------

export const tableRows = (scope) => scope.getByTestId('table-row');

export const dataTableRows = (scope) => scope.getByTestId('datatable-row');

// Waits until a table has either rows or its explicit empty state - never a
// fixed sleep. Covers both CommonTable and DataTable.
export const waitForTable = async (scope) => {
  await expect(scope.getByTestId('table-loading')).toHaveCount(0);
  await expect(
    scope
      .getByTestId('table-row')
      .or(scope.getByTestId('datatable-row'))
      .or(scope.getByTestId('table-empty'))
      .first()
  ).toBeVisible();
};

// ---- actions (CommonTable row actions / ActionsCog) -----------------------

// Row action by name: 'update' | 'delete' | 'view' | 'add', or a slugified
// tooltip / explicit action.testId for anything else.
export const rowAction = (row, name) => row.getByTestId(`table-action-${name}`);

// ActionsCog collapses to a single button when only one action is visible,
// and is a toggle + menu otherwise. The item id is the same either way.
export const runCogAction = async (scope, key) => {
  const item = scope.getByTestId(`actions-item-${key}`);
  if (!(await item.isVisible()))
    await scope.getByTestId('actions-toggle').click();
  await item.click();
};

// ---- vouchers --------------------------------------------------------------
// Batch (MultiVoucher365) and single voucher (Journals) share these ids, so
// the same helpers drive both screens.

export const vouchers = (page) => page.getByTestId('voucher');

export const voucherRows = (scope) => scope.getByTestId('voucher-row');

// Each batch voucher is an accordion item, and a newly added one starts
// collapsed - its rows and its delete button are hidden until expanded. The
// toggle's aria-label says which state it is in.
export const expandVoucher = async (voucher) => {
  const toggle = voucher.getByTestId('voucher-toggle');
  if ((await toggle.getAttribute('aria-label')) === 'Expand voucher') {
    await toggle.click();
  }
  await expect(voucher.getByTestId('voucher-rows')).toBeVisible();
};

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// A row's field by its own name, whichever form it lives in. The full RHF path
// differs - batch: moduleWiseTransactions.<v>.moduleWiseTransactionDetails.<r>.<name>,
// single: transactionDetailsGlobals.<r>.<name> - so match on the suffix
// inside an already-scoped row.
export const rowField = (row, name) =>
  row.getByTestId(new RegExp(`^field-.*\\.${escapeRegExp(name)}$`));

// SweetAlert2 confirmations (checkForConfirmation and friends).
export const confirmDialog = async (page) => {
  await page.locator('.swal2-confirm').click();
};

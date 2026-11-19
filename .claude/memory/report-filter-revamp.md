# Report Filter Revamp (2026-11-04 / 05)

Commits `9a5210cf2` (Report Filter UI), `dad4175a3` (TB filter + Payment
Receipt), `0ae61ab79` (Financial), `39536054b` (General Ledger), `dc241ca18`
(TB fill cells). Read with [[dynamic-dimensions-cross-report]] and
[[report-navigation-hook]].

## Deleted files - don't go looking for them
| Gone | Replaced by |
|---|---|
| `LedgerReportGeneral/Forms.jsx` (+ `Forms.module.scss`) | `LedgerFilterForm.jsx` + `ledgerReportConfig.js`; `GeneralLedgerReportFilter.jsx` is now an 87-line tab shell |
| `FinancialReport/CreateFinancialReport.jsx` | `BalanceSheetFilter.jsx`, `IncomeStatementFilter.jsx`, `FinancialFilterForm.jsx`, `financialReportConfig.js`, `useFinancialReportForm.js` |

Older memory notes (dropdown inventory, api-payload-guards rename list) still
name the deleted files; treat those as history.

## One dimension cascade: `useDimensionCascade`
`src/accounting/components/DynamicDimensions/useDimensionCascade.js`. Every
report filter used to carry its own copy of clear-children / load-children /
restore-children. Now:
```js
const { getDimensionOptions, handleDimensionChange } = useDimensionCascade({
  dimensionFields, watch, setValue,
  restoredDimensions: resolvedDimensions // from useReportNavigation, or null
});
// field: options = getDimensionOptions(field), onChangeHandler = (item) => handleDimensionChange(field, item)
```
- `handleDimensionChange` clears every descendant in THIS form, then loads the
  children's options for the new item.
- `restoredDimensions` only loads the restored values' CHILD OPTIONS (re-runs
  when `dimensionFields` arrive, so a hard reload works). **Setting the values
  is still the caller's job** (`setValue` per `dimension_<id>`).
- Users: Trial Balance, Ledger Summary, General Ledger (`LedgerFilterForm`),
  Financial (`useFinancialReportForm`), Transaction Report, InvoiceListFilters,
  DashboardFilters. Still on raw `useDimensionOptions` (not report filters):
  `Voucher365`, `useDimensionsField`, `VoucherTypeParticularMapCreate`,
  `DimensionItemMappingForm`.
- **New/rewritten report filters use this hook.** Don't hand-write the two
  restore effects again. The old LedgerSummaryReportFilter TDZ trap (an
  `ensureOptions` dep above its `useDimensionOptions` call) is gone with them.

## Shared layout: `FilterComponents/reportFilterLayout.js` + `FilterSection.jsx`
- `FIELDSET_STYLE` + `FIELD_ROW_GUTTER` (`g-2`, fields pass `noBottomMargin`):
  the density every report filter panel uses.
- `HALF_SECTION` / `FULL_SECTION` pair a section's width with its field grid.
  Two half sections must be ADJACENT in `sections` to share a row.
- `DIMENSION_FIELD_COL`: 6 across from xxl, 4 from lg. `xl` repeats `lg` on
  purpose because `InputLoaderSkeleton` sizes from the same keys.
- `FilterSection` = titled fieldset + field row (`afterFields` slot for the
  skeleton). Used by TB, Ledger Summary, General Ledger, Financial,
  Transaction Report.
- Sections are grouped by what the controls DO (scope / voucher / search /
  dimensions), not one catch-all "General Selection".
- `FilterSection.module.css`: light mode only, the section gets
  `--border-color` + `--body-bg` fill (Bootstrap `.border`'s `#eeee` vanished on
  white), and inputs inside get `--card-bg` back with `!important` (the app
  forces `.select__control` / rsuite input-group transparent). Dark mode is
  deliberately untouched (`body:not([data-theme-version='dark'])`).
- Trial Balance: only the grouping changed, field names/defaults kept, so the
  payload is the same.

## General Ledger (`/general-ledger-report`)
- `LEDGERS` in `ledgerReportConfig.js`: GL + Supplier/Customer/Employee/Feeder.
  Each tab is the same form around a different account field.
  `account.nameKey` / `numberKey` are the display keys the preview's
  `selectedAccountMapping` reads.
- Each tab is its own `LedgerFilterForm` with its own form; `unmountOnExit` means
  switching tabs starts fresh. An incoming filter (from another report) opens
  ITS ledger's tab, refills it and auto-runs, only until the user switches tab.
  Before, tabs stayed locked after such an arrival.
- GL tab: Opposite GL / Sub GL is now REQUIRED once an Account Type is picked.
  The old form meant to require it but its handler threw first, so the report
  ran on Account Type alone.
- `dimensionItem` is built in `buildLedgerParams` (null when nothing picked).
  The old `baseModel` in GeneralLedgerReportFilter no longer exists.

## Financial reports
- Balance Sheet and Income Statement each own ONE form
  (`useFinancialReportForm`). The old single component ran both forms side by
  side and BS's dimension cascade cleared IS's children; that bug is gone.
- `STATEMENT` (`BS`/`IS`) is the `reportType` on the request and the tab key.
  Summary vs Details is `REPORT_VIEW`, deliberately NOT called `reportType`.
- `VIEW_TYPE_OPTIONS` (`Monthly`/`Actual`) is sent as the `ViewType` query param
  of the month-wise details endpoints; defaults to `Monthly`; details only.

## Smaller changes, same days
- **Trial Balance "Fill in empty cells"**: `DimensionBreakdownTable` takes
  `fillEmptyCells` + `onFillEmptyCellsChange` (the checkbox renders beside
  Expand All only when the handler is passed). It repeats each ancestor's label
  on descendant rows. Display only. The caller (`TrialBalanceReportPreview`)
  owns the state so its export follows it.
- **Payment Receipt `accountSubType`**: optional dropdown, Cash = 1 / Bank = 2
  (hardcoded `ACCOUNT_SUB_TYPE_OPTIONS`). Empty sends `null`, i.e. both. Dates,
  branches and currency are now marked `required` per field (was a blanket
  `required` on every field).
- **Payment Receipt Ledgers (2026-11-19)**: picking a sub type loads
  `GetByGLCode?branchIds=<selected>&accountSubType=<id>` into a "Ledgers"
  multi-select (`glIds`, disabled until a sub type is picked; cleared when the
  sub type changes; pruned when branches drop a picked GL). Sent as repeated
  `glIds=` keys - the preview now builds its URL with `buildQueryString`
  (params null), since axios would write `glIds[]=`. None picked = not sent.
  Filters are now `FilterSection`s: [Date Range | General Selection] +
  [Account Selection]. **Unconfirmed:** dev swagger (2026-11-19) listed neither
  `GetByGLCode`'s `accountSubType` nor `Report/PaymentReceipt`'s `GlIds` yet.

# Voucher List (InvoiceList) Permissions (2026-11-04, `351f4d408`)

`src/accounting/pages/shared/InvoiceList.jsx` +
`src/accounting/components/invoice/BulkActionBar.jsx`.

## Codes (`AccountingComponentCode`)
| Code | Name | Gates |
|---|---|---|
| `2200` | `TransactionsBulkPost` | posting (row, details popup, bulk) AND **Reverse Entry** |
| `2300` | `ApproveRejectVoucher` (new) | Checker Mode: approve / reject on row, bulk and details popup; the Maker/Checker switch itself |
| `4100` | `TransactionsBulkDelete` | bulk delete |
| `Update` / `Delete` (generic) | row Edit / row Delete (on top of "creator only" and "not reversed") |

## Rules
- **Without 2300 the Maker/Checker switch is hidden** (no half-usable mode).
- Opening another user's batch (from the batch list) also puts the user in
  Checker Mode, because that is the only mode that lists other users'
  vouchers. So 2300 is checked on EACH approve/reject control, not just at the
  mode switch. Checker Mode without 2300 is view-only: `BulkActionBar` returns
  null.
- A `voucherListPreset` asking for Checker Mode is honoured only with 2300.

## DataTable row actions: `componentCode` first, then `isShow` (since 2026-11-17)
DataTable filters `actionIcons` once (`useComponentCodeCheck` in
`useAccessPermission.js`): an action with a `componentCode` the current menu
does not grant never renders; the rest go through `isShow(row)` as before. An
action without a `componentCode` is decided by `isShow` alone. Same rules as
`useAccessPermission` (a menu with no codes yet allows everything except
TaxPermission). When no action survives, the Action column is dropped.

Until then DataTable used `componentCode` only for the `data-testid`, and pages
that forgot to repeat the check in `isShow` (Employee, Feeder, Supplier,
Customer, ParentGL, SubsidiaryGL, requisition Configuration, ...) showed
Edit/Delete to everyone. This page's own flags in `isShow` are now a second
check, kept because Reverse Entry carries no `componentCode`. The row action
`useMemo` must still list every permission flag it reads in its deps.
`isShow` is still required: an action without one never renders.

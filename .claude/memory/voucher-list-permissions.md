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

## Trap: DataTable does NOT hide row actions by `componentCode`
Only `CommonTable` wraps each action in `PermissionWrapper`. **DataTable**
(`DataTable/TableHelpers.jsx`) reads `componentCode` only to build the
`data-testid` (`actionTestKey`). On any DataTable page, put the permission check
in the action's `isShow`, and keep `componentCode` for the test id. The row
action `useMemo` must list every permission flag it reads in its deps.

# Single Voucher - Bank Reference copy (built 2026-11-19)

Branch `feat/single-voucher-bank-ref-pick`, commits `791ba4db8`, `c6faf4803`.
Single voucher only; batch voucher is untouched.

## Why
Bank reconciliation matches on the row `reference`. The reference typed on a
bank row must therefore also sit on the voucher's other rows, so the same
number is found when the bank statement is reconciled.

## Files - `src/accounting/components/GLmodule/Journals/`
| File | Role |
|---|---|
| `logic/bankReference.js` | every rule (pure, no React) |
| `hooks/useBankReference.js` | modal state, open from button / from submit, apply |
| `components/BankReferenceModal.jsx` | the modal (`CommonModal`) |
| `components/EntryTable/EntryRow.jsx` | Copy Ref button beside the Reference field |
| `index.jsx` | wires the hook; `handleSubmit(submitWithBankReference, ...)` |

`useVoucherSubmit.js`, the yup schema, shared components and the payload were
not changed. `reference` was already a row key in the payload.

## Rules (user decisions)
- **Bank row** = the row's ACCOUNT is a Bank recon GL: `(isReconGL || reconGlId)`
  and recon type `3` (`reconGlTypes.Bank`). Any voucher type, any row position.
  The type falls back to `getReconPartyFromRow` (saved `bankAccountId`) only
  while the row still has a `reconGlId` - template rows may not carry
  `reconGlFor`.
- **Every other row is a copy target**, including a plain GL row with a bank
  account picked in Sub Ledger (that pick sets `reconGlFor = 3` but not
  `isReconGL`). Do NOT protect those rows: it was tried, the user's vouchers
  use exactly that shape, and it left the modal with nothing to copy to
  (radios disabled, Apply did nothing). Reverted the same day.
- **A bank row's reference is mandatory** and is never overwritten by another
  bank's reference.
- Nothing is copied automatically while typing (an earlier copy-on-blur design
  was dropped). Copy happens only through the modal.

## Copy Ref button
Icon beside every row's Reference field, `data-testid="voucher-row-copy-reference"`.
`aria-disabled` on non-bank rows (not `disabled`), like the row +/- buttons, so
the Tab order is the same on every row. Opens the modal in COPY mode with that
row pre-selected.

## Modal
Lists each bank row: radio, row no., account, sub ledger, editable reference.
- **Copy fills EMPTY target rows only** (user rule, 2026-11-19, same day as the
  build): a non-bank row that already has any reference text is never
  replaced, in both modes. The first version replaced every target row (with a
  warning) and had "linked" rows follow an edited bank reference; both are
  gone. Do not bring them back.
- **COPY mode** (button): Apply needs only the selected row's reference; other
  bank rows may stay empty. When no target row is empty the radios are
  disabled and a note says nothing will be copied
  (`bank-reference-no-target`); Apply then only saves edited bank references.
- **SUBMIT mode**: every bank reference must be filled; the radios are disabled
  when no target row is empty.
- `resolveTargetReferences` returns the empty target rows with the selected
  reference; `isSelectionNeeded` = some target row is empty.

## Submit gate (`needsBankReferenceChoice`)
Runs after yup passes, before the existing "proceed without attachment"
confirm. The modal opens when the voucher has a bank row AND
- any bank reference is empty, or
- some target row's reference is empty.
A target row with its own different reference does not open the modal.
Cancel returns to the voucher without submitting. "Apply and submit" writes the
rows, then calls `handleSubmit(submitJournal, onInvalidSubmit)()`.

Edit mode (`savedRows` = `invoiceEditData.moduleWiseTransactionDetails`): a
voucher with empty target rows is asked only when a bank reference differs from the saved
row (matched by row `id`) or a bank row was added. An EMPTY bank reference
always opens the modal, old vouchers included - deliberate, the user's rule is
that a voucher cannot go out with an empty bank reference.

## Traps
- `.form-control.is-invalid` has `border-right: 0rem !important` in
  `_form-validation.scss` (old template rule), so the red border has no right
  edge. The modal input uses `aria-invalid` instead, which `_odoo-forms.scss`
  styles with a full border. Use `aria-invalid` for any new plain input.
- The modal is rendered OUTSIDE the `<form>` in `index.jsx`, so Enter in its
  inputs cannot submit the voucher.

## Verified
eslint (0 errors), `npm run build`, and node checks of `logic/bankReference.js`
(esbuild bundle). The user tested the modal in the browser (copy from the
button, empty-reference state). **Not run:** `npm run e2e`; template and
edit-mode paths in a browser.

Test ids are listed in README, End-to-end tests.

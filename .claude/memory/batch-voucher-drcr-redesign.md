# Batch Voucher Dr/Cr Redesign (Voucher365.jsx)

## Files
- `src/accounting/components/GLmodule/Voucher365.jsx` — per-voucher row table (rendered once per voucher inside `VoucherAccordionItem`)
- `src/accounting/components/GLmodule/Helpers365/VoucherAccordionItem.jsx` — per-voucher header fields (Date/Type/Narration/Rate) + renders `Voucher365`
- `src/accounting/components/GLmodule/MultiVoucher365.jsx` — top-level batch page, owns `moduleWiseTransactions` (the voucher list)
- `src/accounting/components/GLmodule/Helpers365/OverlayInput.jsx` — shared account-details popup input
- `src/accounting/components/GLmodule/Helpers365/RowAttachmentModal.jsx` — new, wraps `CommonModal` + `MultiVoucherAttachment` for per-row attachments
- `src/accounting/components/GLmodule/Helpers365/initialConfiguration.js` — `singleTransaction` (row defaults), `mapTransactionsForApi`
- `src/accounting/components/GLmodule/Helpers365/multiVoucherValidation.js` — yup schema
- `src/accounting/components/GLmodule/Helpers365/__common_styles_365.css`

## Dr/Cr row-exclusivity rule
Row 1 (index 0) may carry **both** Dr and Cr **only while it's the lone row in that voucher** — that's the "single voucher" case. The moment a 2nd row exists (`transactionRow.length > 1`), row 1 stops being exempt too — it already has exactly one side filled at that point (the `+ Row` button disables itself once row 1 has both sides filled, via `isSingleVoucherComplete`), so it just starts following the same Dr-XOR-Cr rule as every other row.

Every non-exempt row: whichever side has no amount gets its Dr/Cr amount input, Account Details (`OverlayInput` + subfields), and Descriptions **disabled** — computed live via `watch()` on the sibling field, not stored state. `handleDrCrInput` clears the other side's amount + sweeps and clears every field belonging to that side (`clearSideFields`, keyed by the `offset_` prefix) so a stale value can never sit in a disabled field.

**Rejected alternative** (tried and reverted per user correction): pre-determining which side is disabled for row 2+ based on row 1's own filled side (`laterRowsDrDisabled`). The correct behavior is per-row self-exclusion for every non-exempt row, not inheritance from row 1.

`ROW_SHARED_FIELD_KEYS` (Set: `id`, `isIgnore`, `budgetAmount`, `drAmount`, `crAmount`, `attachment`, `reference`) — fields every row carries regardless of side, never touched by `clearSideFields`'s sweep. **Any new row-level field that isn't side-specific must be added to this Set**, or it'll be wrongly wiped whenever that row's Dr or Cr side gets disabled.

## Per-row attachment (replaces old per-voucher attachment)
`attachment: []` moved from voucher-level (`newVoucher`) to row-level (`singleTransaction`). UI: `MdAttachFile` icon + count badge (only shown when count > 0) per row, opens `RowAttachmentModal` scoped to `${accessor(index)}.attachment`. Submission-side (`MultiVoucher365.jsx`'s `submitJournal`): `singleLevelFiles` now flattens off **raw form data** (`data.moduleWiseTransactions[].moduleWiseTransactionDetails[].attachment`), not `formattedPayload`, since `mapTransactionsForApi`'s output never carries `attachment` (not one of its destructured/re-emitted fields) — still tagged with the same `voucherId: voucherIndex + 1` correlation used for the upload/response matching.

## Table column order (as of this redesign)
SL | Account Details | Descriptions | Dr. Amount | Cr. Amount | Account Details (offset) | Descriptions (offset) | Budget | Reference | Ex. Tax | Attachment | Action

Budget moved from 3rd position to just before Ex. Tax. Reference is a new per-row field (`reference` in `singleTransaction`, carried through `mapTransactionsForApi`'s both Dr-leg and Cr-leg pushes identically since it's a shared per-row note, not split like `accountParticular`/`offset_accountParticular`).

## Totals row realignment
Leading spacer `colSpan` had to be recomputed every time a column was added/removed after it — it must always sum to exactly the columns it visually spans, or `+ Row`/Delete cell (both use `rowSpan`) silently shifts left into the wrong column. Also removed the "Amount In Words" row entirely (and its `totalDrCrAmountInWords`/`toWords` import, now dead code).

## Narration relocated, Other Info + voucher-wide Exclude-From-Tax disabled
- Narration (`genParticular`) moved from the table's totals row into `VoucherAccordionItem.jsx`'s top field grid, between Voucher Type and Rate Type.
- "Other Info" (`OverlayInput` + `descriptionFields`) in `Voucher365.jsx`'s totals row is commented out (not deleted) — replaced by an empty filler `<td>` sized to preserve column alignment for what comes after it.
- Voucher-wide "Exclude From Tax Accounting" checkbox (`VoucherAccordionItem.jsx`, cascaded `isIgnore` to every row) is commented out — redundant now that each row has its own Ex. Tax checkbox. Its `useAccessPermission`/`AccountingComponentCode` imports and `handleIsIgnore` are commented alongside it.
- The "Tag" section (badge add UI: text input + color picker + add button) is also commented out in `VoucherAccordionItem.jsx`. Badge *display* + `removeBadge` in the accordion header stay live.

## Voucher Delete button moved into the table
Moved from a plain flex row above the table (`VoucherAccordionItem.jsx`) into `Voucher365.jsx`'s totals row, in the same `rowSpan` cell that used to hold `+ Row` (now aligned with the **Action** column instead — `+ Row` shifted to sit in the **Reference** column of that same row). Passed down as `onDeleteVoucher={() => deleteVoucher(voucherIndex)}` + `canDeleteVoucher={voucherForms?.length >= 2}` props.

**Gotcha — `CommonTooltip` causes horizontal table overflow**: `CommonTooltip` (`src/accounting/components/common/CommonTooltip.jsx`) is not a real hover-only tooltip — it renders its label as an absolutely-positioned `<span>` (`opacity: 0` by default, shown via a `:hover` sibling-selector), centered under its parent (`left: 50%; transform: translateX(-50%)`). Even at `opacity: 0` it still occupies layout space, and since it's wider than an icon-only button, it can stick out past a container's edge and get picked up by `.table-responsive`'s `overflow-x: auto` as scrollable content — a phantom horizontal scrollbar with nothing visibly overflowing. Fix applied: dropped `CommonTooltip` for the Delete button, used a native `title="Delete"` attribute instead. Watch for this any time a `CommonTooltip`-wrapped button sits in the last column of a bordered/responsive table.

Also: removed the `<Button>` wrapper around the Delete icon per user preference — bare `MdDelete` icon (`2rem`, matching `MdAddCircle`/`MdRemoveCircle` sizing convention elsewhere in this file) with `onClick` gated by `canDeleteVoucher` and gray/red + not-allowed/pointer styling for disabled state (same pattern as the row-remove icon), no Button component.

## Configurable table font size
`__common_styles_365.css`:
```css
.custom-table-wrapper {
  --voucher-table-font-size: 10px; /* one variable resizes the whole table */
}
.custom-table-wrapper,
.custom-table-wrapper * {
  font-size: var(--voucher-table-font-size) !important;
}
```
`!important` + universal selector needed because Bootstrap utility classes (`fs-5`, `.form-control`) and react-select's own classes set explicit font-sizes that wouldn't otherwise inherit. Portal-rendered content (react-select menus via `menuPortalTarget={document.body}`, `RowAttachmentModal`, the collapsed-flyout popups) renders outside this DOM subtree so it's unaffected — the selector only matches real DOM descendants.

## Performance: don't subscribe to `formState.errors` in a large dynamic-row form
See [[asset-group-create-tree-mapping]] — same root cause found in `AssetGroupCreate.jsx` applies here too if a similar giant dynamic-field form pattern is reused: `CommonInputFields`' text/textarea inputs (`CustomInput` in `CommonInputFields.jsx`) call `control.setError(name, null)` on every keystroke, and RHF's `setError` broadcasts to every component that reads `formState.errors` regardless of whether the error value actually changed. If a component with many rows/fields destructures `formState: { errors }` at the top level, every keystroke in *any* field re-renders the *entire* component tree. Fix: don't read the live `formState.errors` when the form has no resolver (so `errors` was never going to hold a real message anyway) — pass a stable empty object instead to break the subscription.

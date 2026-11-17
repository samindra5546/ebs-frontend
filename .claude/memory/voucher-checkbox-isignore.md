# Voucher Tax Checkboxes — "Include Tax" over `isIgnore` (inverted label)

## Files

- `src/accounting/components/GLmodule/Voucher365.jsx` — batch row box
- `src/accounting/components/GLmodule/Helpers365/VoucherAccordionItem.jsx` — batch voucher-level box (accordion header)
- `src/accounting/components/GLmodule/Journals/index.jsx` — single voucher-level box (top of form)
- `src/accounting/components/GLmodule/Journals/components/EntryTable/EntryRow.jsx` — single row box
- `src/accounting/components/GLmodule/Helpers365/AttachmentTile.jsx` (`IgnoreCell`) — per-attachment box
- `src/accounting/components/common/CommonInputFields.jsx` — `CustomCheckbox`'s opt-in `inverted` prop

## The label is inverted, the data is not (2026-10-03)

The UI says **Include Tax** / **Incl. Tax**; the field is still the backend's
`isIgnore` (true = excluded). **Checked <=> `isIgnore === false`.**

The inversion lives ONLY at the checkbox:

- row boxes: `<CommonInputFields type="checkbox" inverted />` — `CustomCheckbox`
  renders `!value` and writes `!checked` back;
- attachment box: `checked={!isIgnore}`; its `onToggleIgnore` already flips
  `isIgnore`, so it needs no inversion of its own.

Nothing else changed: form state, edit hydration (`...item` spread in
`useJournalForm.js`), the "excluded rows must balance" yup rules, the excluded
totals, `buildAttachmentsPayload` and both submit builders all still read
`isIgnore` with its backend meaning. **Do not flip the stored value** to match
the label — that would need inverting at hydration AND submit AND in every
internal reader (validation, totals, attachment payload), and missing one
silently mis-books tax.

## Default is EXCLUDED — `isIgnore: true` (user rule, 2026-10-03)

A new row starts excluded from tax, so its Incl. Tax box starts **unchecked**;
only a user ticking it sends `isIgnore: false`.

- **Rows:** `singleTransaction` (batch) and `journalDetailSingleRow` (single) in
  `initialConfiguration.js` carry `isIgnore: true`. Every row-creation path
  spreads one of these — `+ Row` in both forms, the voucher-type reset in
  `Journals/index.jsx`, template load (`useVoucherTemplates.js`, which does not
  save `isIgnore` in a template, so template rows also start excluded) — so
  there is no second default to keep in step.
- **New attachments:** `MultiVoucherAttachment`'s `newAttachmentIsIgnore` prop,
  passed `true` only by `RowAttachmentModal` (voucher-only). It defaults to
  `false` because the same component also backs revenue `AddFiles` and OTA
  reconciliation, which are not voucher screens.
- **Edit mode reads the saved value unchanged** — saved rows and
  already-uploaded attachments keep their own `isIgnore`; only rows/files added
  during the edit get the new default.
- `mapTransactionsForApi`'s `isIgnore = false` destructuring default was left
  alone on purpose: it only fires for an undefined value, and `CustomCheckbox`
  shows undefined as included (`!undefined`), so changing that fallback alone
  would make the screen and the payload disagree.

**Consequence for users WITHOUT `TaxPermission`:** the column is hidden, so
they cannot tick anything — every row they save goes out `isIgnore: true`.
`TaxPermission` is deny-by-default when a menu has no componentCodes yet (see
[[permission-fallback-exceptions]]), so that includes every user on such a menu.
Tax status can still be changed afterwards from the voucher list's tax toggle
(`InvoiceList.jsx` `updateTaxStatus`).

Validation is unaffected: with every row excluded, the excluded-rows balance is
the whole-voucher balance, already required.

## Voucher-level box is DERIVED, never stored

```js
const isEveryRowTaxIncluded =
  rows?.length > 0 && rows.every((row) => !row?.isIgnore);
// onChange: set every row's isIgnore to !checked
```

Replaced the old stored voucher-level `isIgnore` + `rowExcludedFromTax` sync
(removed from Voucher365, Journals/index, EntryTable, EntryRow). Derived means
it cannot go stale — on single-voucher edit the master's own `isIgnore` from
the backend (which `...invoiceEditData` still spreads into form state) is now
simply unused, so a partially-excluded saved voucher shows the box unchecked
correctly. Both forms already `watch` the rows array, so deriving adds no
re-renders.

The voucher-level `isIgnore` was never sent to the backend (both submit
builders whitelist keys), and still isn't. `newVoucher`/`initialValues` in
`initialConfiguration.js` still carry a voucher-level `isIgnore: false` — dead,
harmless.

## Test IDs unchanged

`voucher-exclude-tax` and `attachment-extax` keep their old names (listed in
README § End-to-end tests; no spec drives them). Their checked state now means
"included".

## Read-only views already say Included / Excluded

`InvoiceCommonDetails.jsx` renders the text "Included"/"Excluded" off
`isIgnore` — not a checkbox, no change needed.

## Bank voucher type = Included by default — SINGLE voucher only (2026-11-17)

When the selected voucher type's `code` is Bank (any case), single-voucher rows
start **included** (`isIgnore: false`). One rule: `isBankVoucherCode` /
`defaultRowIsIgnore(code)` in `initialConfiguration.js`.
- Applied in `Journals/index.jsx` (the two rows rebuilt on type change),
  `EntryTable.jsx` (`+` row and `newAttachmentIsIgnore` on the attachment
  modal) and `useVoucherTemplates.js` (template rows).
- **Batch voucher deliberately does NOT do this** (user decision, same day):
  it was built, then removed - batch rows and attachments keep the plain
  excluded default whatever the type. Don't add it back to `Voucher365` /
  `VoucherAccordionItem`.
- `RowAttachmentModal` takes `newAttachmentIsIgnore` (default `true`); only
  single voucher passes it.
- Users without TaxPermission (column hidden) get single Bank vouchers saved
  as included - confirmed intended by the user.
- The voucher-level box stays derived: untick one row and it unticks.
- **Every Bank check is case-insensitive via `isBankVoucherCode`, in BOTH
  forms**: `isBankPath`, the batch cheque-section render, the batch
  `bankCheque` payload gate and the shared `chequeAllOrNone` rule. Don't compare
  to `postingKeyTypesMap.get(3)` directly in the voucher module.

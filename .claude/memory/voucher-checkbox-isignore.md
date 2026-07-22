# Voucher isIgnore Checkbox Logic

## Files
- `src/accounting/components/GLmodule/Journals/index.jsx` (+ `components/FormActions.jsx` for the checkbox UI) — single-voucher
- `src/accounting/components/GLmodule/Voucher365.jsx` (+ `Helpers365/VoucherAccordionItem.jsx` for the checkbox UI) — multi-voucher

## Rule
Voucher-level `isIgnore` = `true` **only when every transaction row is checked**. Checking any single row must NOT auto-check the whole voucher.

## The voucher-level checkbox is now UI-only — never sent to the backend
As of 2026-07-22: this voucher-level `isIgnore` (the "Select All (Exclude From Tax)" checkbox — renamed from "Exclude From Tax Accounting" to actually describe what it does) drives two directions of sync, both purely client-side:
- **Master → rows**: checking/unchecking it (`handleIsIgnore` in `VoucherAccordionItem.jsx` / `Journals/index.jsx`) sets every row's own `isIgnore` to match.
- **Rows → master**: `rowExcludedFromTax` (below) sets it to checked once every row happens to be checked individually.

The backend now derives tax exclusion purely from each row's own `isIgnore` (already true before this change — see [[api-payload-guards]] and `mapTransactionsForApi`/`buildDimensionItem`-adjacent row mapping), so the voucher-level value is **deliberately omitted from the submit payload**: `MultiVoucher365.jsx`'s `formattedPayload.moduleWiseTransactions[].isIgnore` and `useVoucherSubmit.js`'s top-level `payload.isIgnore` were both removed (row-level `isIgnore` in each still goes out as before — only the voucher-level one was dropped). If this checkbox ever needs to come back as a real API field, it was previously sent as `isIgnore` at the voucher/master level — check both submit builders again.

## Correct implementation
```js
// Journals/index.jsx
const rowExcludedFromTax = () => {
  const currentRows = getValues('transactionDetailsGlobals');
  const allChecked = currentRows?.every((row) => row?.isIgnore === true) ?? false;
  setValue('isIgnore', allChecked, { shouldDirty: true });
};

// Voucher365.jsx
const rowExcludedFromTax = () => {
  const currentRows = getValues(
    `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails`
  );
  const allChecked = currentRows?.every((row) => row?.isIgnore === true) ?? false;
  setValue(`moduleWiseTransactions.${currentIndex}.isIgnore`, allChecked);
};
```

## Why `getValues`, not the `watch` snapshot
RHF updates its internal store before firing the external `onChange` on a Controller. The `watch` snapshot is refreshed on re-render — one tick behind when `rowExcludedFromTax` fires. `getValues(path)` reads the already-committed value, so it sees the just-toggled row correctly.

**Prior bug:** used `.some()` (any row → whole voucher checked) and the stale `watch` snapshot.

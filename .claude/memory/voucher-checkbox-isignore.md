# Voucher isIgnore Checkbox Logic

## Files
- `src/accounting/components/GLmodule/Journals.jsx` — single-voucher
- `src/accounting/components/GLmodule/Voucher365.jsx` — multi-voucher

## Rule
Voucher-level `isIgnore` = `true` **only when every transaction row is checked**. Checking any single row must NOT auto-check the whole voucher.

## Correct implementation
```js
// Journals.jsx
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

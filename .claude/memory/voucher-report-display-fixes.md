# Voucher/Invoice Report Display Fixes

Several independent bugs found across the pages that render `InvoiceCommonDetails.jsx` (voucher detail display, used by both live editing and read-only report views) and its neighboring components.

## `genParticularValue` must be its own top-level prop — not nested inside `voucherInfo`
`InvoiceCommonDetails.jsx` destructures `genParticularValue` as a **sibling** prop to `voucherInfo`, not a key read from inside it:
```js
const InvoiceCommonDetails = ({
  isReport = false,
  genParticularValue = '',   // ← separate prop, never read from voucherInfo
  voucherInfo = {},
  ...
})
```
Two callers set `genParticularValue` as a key **inside** the `voucherInfo` object instead of passing it as its own prop — so it silently defaulted to `''` and the Particular/Narration field never showed a value in the on-screen UI, even though the data was correct:
- `src/accounting/pages/GLmodule/BatchWiseTransactionDetails.jsx`
- `src/accounting/pages/reports/Details/General.jsx`

Both fixed by adding `genParticularValue={item?.genParticular}` (or equivalent) as an explicit prop alongside `voucherInfo`. The PDF export path (`transactionPDFMaker`) was unaffected by this bug — it reads `voucherInfo.genParticularValue` directly, a different consumer with a different convention, so the PDF always showed it correctly while the on-screen UI didn't.

**When wiring a new `<InvoiceCommonDetails>` call**: always pass `genParticularValue` explicitly, don't assume nesting it in `voucherInfo` works.

## `dimensionNamesOrdered` must be computed reactively, not baked in once
See the fix in `InvoiceList.jsx`/`General.jsx`: `dimensionFields` (from `useCompanyDimensions()`) loads asynchronously, independently of whatever async handler fetches the transaction rows. Baking `dimensionNamesOrdered` into the rows **once**, inside a `fetchShowInfo`-style async callback, races against `dimensionFields`' own load — if `dimensionFields` was still empty at that moment, the result is `[]` forever (not re-computed on a later render).

Fix: derive `dimensionNamesOrdered` via a `useMemo` keyed on **both** the raw transaction array and `dimensionFields`, so it recomputes whenever either changes:
```js
const hasMetaData = (metaData) => {
  if (!metaData) return false;
  if (typeof metaData === 'string') {
    const trimmed = metaData.trim();
    return trimmed.length > 0 && trimmed !== '{}';
  }
  if (typeof metaData === 'object') return Object.keys(metaData).length > 0;
  return true;
};

const withDimensionNames = (items = []) =>
  items.map((item) => ({
    ...item,
    dimensionNamesOrdered: hasMetaData(item?.metaData)
      ? buildDimensionNamesOrdered(item?.metaData, dimensionFields)
      : []
  }));

const enriched = useMemo(() => withDimensionNames(rawItems), [rawItems, dimensionFields]);
```
`hasMetaData` guards against `metaData` arriving as `null`/`''`/`'{}'`/`{}` — all resolve to `false` without even calling `buildDimensionNamesOrdered`.

**Dead fallback removed**: `InvoiceCommonDetails.jsx` used to have `item?.dimensionNamesOrdered ?? [item?.departmentSetupName, item?.airportName, item?.posName]`. Since `dimensionNamesOrdered` is now always an array (never nullish) from every caller, and the API no longer returns those 3 fields at all, that fallback was unreachable dead code — removed to just `item?.dimensionNamesOrdered ?? []`.

## `BatchWiseTransactionDetails.jsx` had a live (not dead) undefined-variable bug
```jsx
{transactionReportDetailsData?.voucherAttachments?.length > 0 && (
  <PreviewInvoiceAttachments hideDeleteBtn={true} files={transactionReportDetailsData?.voucherAttachments} />
)}
```
`transactionReportDetailsData` doesn't exist anywhere in this component's scope — it's a copy-paste leftover from `General.jsx` (which does have that variable). This was **not** commented out — it would throw `ReferenceError: transactionReportDetailsData is not defined` on render whenever the batch had any vouchers (it's inside the `vouchersInThisBatch.map((item, index) => ...)` loop). Fixed to reference `item` (the actual loop variable). **Lesson**: when copy-pasting JSX between sibling report pages, grep for the source variable name in the destination file before assuming it compiles — this kind of bug won't show up in `npm run build` (JSX doesn't do variable-existence checking), only at runtime.

## `OverlayInput.jsx` cached display value didn't re-sync on `disabled`
`overlayFieldValue` (local state showing the "Account Details" summary text) only recomputed in a `useEffect([isActive])` — i.e. only when the popover opened/closed. It never re-synced when the field became `disabled`, which is exactly the moment `Voucher365.jsx`'s `clearSideFields` wipes the underlying RHF values via `setValue` (Dr/Cr side-exclusivity). Result: the underlying form data was correctly cleared, but the cached display text kept showing the stale value until the user happened to reopen that field's popover.

Fix: add `disabled` to the effect's dependency array:
```js
useEffect(() => {
  setOverlayFieldValue(displayValue());
}, [isActive, disabled]);
```
**General lesson**: any component caching a "display" value derived from external form state must re-sync on every event that could invalidate it — not just the interaction you initially designed it around.

## `PreviewInvoiceAttachments.jsx` tile alignment (two separate causes)
- Non-image tile (`<a>`) had a stray `mt-3` class the image tile (`<button>`) lacked — pushed it down relative to image tiles in the same row. Removed.
- Only the non-image branch rendered a filename caption underneath — image tiles had none, so tile heights/content differed. Made both branches render the same caption.
- Image `<button>` was missing the `d-flex` class the non-image `<a>` had — different outer display type (inline-block vs flex/block) threw off how the sibling caption `<span>` stacked, specifically for images. Added matching `d-flex justify-content-center align-items-center`.

Also switched the preview modal's custom `X` close button to `CommonModal`'s own `showCloseButton` prop instead of a hand-rolled button.

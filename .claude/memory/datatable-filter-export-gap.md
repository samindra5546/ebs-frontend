# DataTable Filter/Export Consistency

## The bugs (both in `src/accounting/components/common/DataTable/DataTable.jsx`)

1. **`onFilteredDataChange` only ever passed `(filteredData, columnFilters)`** — never the global-search-box text, and the effect firing it didn't even watch `globalFilter` as a dependency. Any page whose PDF/Excel export relies on this callback silently ignored whatever the user typed into "Search all columns...".
2. **The effect was gated by a filtered-row-COUNT comparison** (a `prevFilteredDataRef`), not by whether the filter actually changed. For tree data, a top-level row stays "matched" as long as any descendant matches — so refining a filter within the same branch often leaves the top-level count unchanged, and the callback never re-fires. Pages with few top-level tree roots (e.g. Asset Group) hit this constantly; pages with many roots (e.g. Chart of Accounts) rarely did — which is why the same bug looked "fine" on one page and "broken" on another.

Fixed both: pass `globalFilter` as a 3rd callback arg, fire on every real dependency change (removed the count gate — it was never a valid proxy for "did the filter change").

## `accessorFn` columns were also invisible to global search — on-screen, not just export
`searchValueExists` (DataTable's global-filter matcher) only built its searchable-column list from `col.accessorKey`, never `col.accessorFn`. Any column computing a derived value (e.g. "Name (Code)" combining two raw fields) was silently unsearchable via the global box, even in the live table. Fixed additively — extra check for `accessorFn` columns, existing `accessorKey` path untouched, so it can't regress any current consumer.

## Consuming-page fix patterns — apply per page architecture, not uniformly

- **Client-side tree data** (all rows loaded in one shot): capture `columnFilters`+`globalFilter` from the callback, rebuild the tree from RAW source data — not the row-model's `filteredData`, since a matched row's `.children`/`.subTrees` still points at its full unfiltered subtree, and re-flattening it leaks unrelated rows. Recursive prune: keep a node if it matches OR has a matching descendant, replacing `children` with only the matched subset.
  - Applied in `ParentGL.jsx`, `src/assetManagement/pages/AssetGroup/AssetGroupList.jsx`, `ChartOfAccounting.jsx`, `FinancialReportPreview.jsx`, `LedgerReportSummaryPreview.jsx`, `PaymentReceiptReportPreview.jsx` (2 independent tables → 2 filter states), `TrialBalanceReportPreview.jsx` (summary view only — details view uses `DimensionBreakdownTable`, not `DataTable`, not affected).
- **Server-paginated flat data** (DataTable only ever sees one page; export re-fetches or uses raw current-page data): filter the fetched/current-page array by the same column+global criteria before building the export.
  - Applied in `CustomerWiseBalance.jsx`, `SupplierWiseBalance.jsx`, `GeneralReportDetails.jsx`, `LedgerReportGeneralPreview.jsx`, `InvoiceList.jsx`.
- **`accessorFn`-based columns need their own `columnValueGetters` map** replicating each column's own accessorFn — the export-side matching function can't just read `item[columnId]` for those.

## Genuinely unfixable from the frontend — don't try
- **Pure server-generated blob exports** (`responseType: 'blob'`, e.g. `src/accounting/hooks/use-download-excel.js`'s `downloadExcel`): no JSON response to intercept and filter. `Supplier.jsx`/`Customer.jsx` are this shape — their search-panel fields are structured/ID-based and don't map onto DataTable's own display-text column filters anyway, so there's no safe translation even in principle. Left untouched — this needs a backend change (accepting free-text search params matching each column), not a frontend one.
- **`TransactionReport.jsx`'s Excel path**: same blob-download shape, unfixable. Its **PDF** path fetches interceptable JSON but in a different shape (master/detail voucher documents) than the on-screen flat preview rows — only got a **partial** fix, matching the 3 fields that genuinely correspond (`documentNumber`, `transDate`, `voucherCategoryName`); other on-screen-filterable fields (`accName`, `total`, `dataSourceName`) aren't in the PDF data at that level and are silently skipped rather than guessed at.
- **`UserBranch.jsx`**: not applicable — `showTableTools={false}` hides DataTable's entire toolbar (column filters AND global search), so there's no on-screen filter to be inconsistent with.

**Before adding export to a new report page** (or fixing a "download doesn't match what I filtered" report), check which of these shapes the page is — the tree-prune pattern only applies to the first one, and the blob-download shape can't be fixed client-side at all.

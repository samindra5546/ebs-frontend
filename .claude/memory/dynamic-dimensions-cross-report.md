# Dynamic Dimension Filters — Cross-Report Navigation

## metaData shape (API param)
Dimension selections are serialised as a JSON string under `metaData`:
```js
// { [dimId: GUID]: { id: selectedItemId: GUID } }  — all GUIDs, NOT integers
metaData: '{"9753c22c-...":{"id":"725e7c41-..."},...}'
```
Produced by `dimensionResolver(formData)` in `src/accounting/components/GLmodule/Helpers365/initialConfiguration.js`.

## resolvedDimensions (hook output)
`useReportNavigation` parses `metaData` synchronously:
```js
resolvedDimensions = {
  'dimension_9753c22c-...': '725e7c41-...',
  // { 'dimension_<dimId>': selectedItemId (GUID string) }
}
```
Empty object `{}` when no `metaData` present. No network calls in the hook.

## What AccReactSelectInputController stores in RHF
`valueKey: 'id'` → stores the GUID string only, NOT the full option object. `setValue('dimension_<id>', guidString)` is the correct call.

## Filter restoration pattern (TrialBalanceReportFilter, LedgerSummaryReportFilter, Forms.jsx)

### Effect 1 — apply values
```js
useEffect(() => {
  if (!isEmptyObject(filtering)) {   // MUST use isEmptyObject — {} is truthy
    // ... setValue for regular fields ...
  }
  Object.entries(resolvedDimensions).forEach(([key, value]) => setValue(key, value));
}, [filtering, resolvedDimensions]);
```

### Effect 2 — cascade-load child dropdown options
`setValue` bypasses `onChangeHandler`, so child options are never fetched automatically. Call `ensureOptions` explicitly:
```js
useEffect(() => {
  if (!Object.keys(resolvedDimensions).length) return;
  dimensionFields.forEach((dim) => {
    if (!dim.parentId) return;
    const parentItemId = resolvedDimensions[`dimension_${dim.parentId}`];
    if (parentItemId) ensureOptions(dim.id, parentItemId);
  });
}, [resolvedDimensions]);
// dimensionFields from useCompanyDimensions({ ordered: true }) — parent always before children
```

## Key hooks
| Hook | File | Role |
|---|---|---|
| `useReportNavigation` | `src/accounting/hooks/useReportNavigation.js` | Parses metaData → `resolvedDimensions` |
| `useCompanyDimensions` | `src/accounting/components/DynamicDimensions/useCompanyDimensions.js` | Field definitions; `ordered: true` gives parent-before-child order |
| `useDimensionOptions` | `src/accounting/components/DynamicDimensions/useDimensionOptions.js` | Per-instance options cache; `ensureOptions(dimId, parentItemId)` fetches child options |

## Carry-forward (navigating TO a report)
Spread `...queryParams` as base of `targetFilters` so `metaData` travels automatically:
```js
navigateTo(route, {
  targetFilterKey: 'glSummaryReportPageFilter',
  targetFilters: { ...queryParams, accountNumber: row.accountNo, ... },
  selfFilters: { ...queryParams, ...specialParams },  // include metaData + extra state
  selfRowIdentity: row.id,
});
```

## metaData in GeneralLedgerReportFilter baseModel
Must explicitly include `metaData` in `baseModel` — it is NOT picked up by the individual-field spread:
```js
const baseModel = useMemo(() => ({
  // ... other fields ...
  metaData: initialFiltering?.metaData ?? null   // ← required for dimension restoration
}), [...deps]);
```

# Cross-Report Navigation Hook (`useReportNavigation`)

## File
`src/accounting/hooks/useReportNavigation.js`

## Purpose
Centralises cross-report navigation state. Stores filters for every report in a single `allFilters` envelope inside `location.state`. No sessionStorage — browser history preserves `location.state` on same-tab refresh; fresh sidebar clicks give `null` → clean state.

## State shape (`location.state`)
```js
{
  allFilters: {
    [filterKey]: { ...queryParams, rowIdentity?: any },
  },
  stepCounter: number,    // 0 = root, 1+ = drilled in
  goBackRoute: string[]   // ancestor pathnames, oldest first
}
```

## Hook API
```js
const {
  myFilters,           // caller's filter values with rowIdentity stripped; ALWAYS at least {}
  resolvedDimensions,  // { 'dimension_<guid>': selectedItemId } — pure parse of myFilters.metaData
  rowIdentity,         // row to highlight in table on return
  allFilters,          // full allFilters envelope (raw)
  isDeepNavigation,    // stepCounter > 0 — drives AccPageTitle back arrow
  navigateTo,          // push forward to another report
  goBack,              // pop stack, return to previous report
} = useReportNavigation('myReportFilterKey');
```

## navigateTo signature
```js
navigateTo(targetRoute, {
  targetFilterKey,    // allFilters key for destination report
  targetFilters,      // values to pre-populate in destination filter
  selfFilters?,       // current report's state to save back — spread queryParams + any extra React state
  selfRowIdentity?,   // row to highlight when returning here
});
```

## CRITICAL: myFilters is never null
`myFilters` is always `{}` minimum. Never use a truthy check:
```js
// WRONG — {} is truthy, triggers on fresh visit
if (myFilters) { setParams(myFilters); }

// CORRECT
if (Object.keys(myFilters ?? {}).length > 0) { setParams(myFilters); }
```
Same in filter components: use `!isEmptyObject(filtering)` not `if (filtering)`.
If `filtering = {}` slips through, `setValue('branchIds', [])` overwrites the active-branch default → validation error.

## selfFilters must include ALL state needed on return
Any React state that drives UI (e.g. button visibility) must be spread into `selfFilters` — otherwise it is lost on re-mount.

**Pattern — `specialParams` in `LedgerReportSummaryPreview`:**
```js
// LedgerReportSummaryPreview — specialParams.isReconGL drives the "Summary" button isShow
navigateTo(route, {
  targetFilterKey: '...',
  targetFilters: { ... },
  selfFilters: { ...queryParams, ...specialParams },  // merge extra state
  selfRowIdentity: item?.month
});
```
Then restore in the parent (`LedgerReportSummary.jsx`) `useEffect`:
```js
useEffect(() => {
  if (Object.keys(glSummaryReportPageFilter ?? {}).length > 0) {
    setParams(glSummaryReportPageFilter);
    if (glSummaryReportPageFilter?.isReconGL !== undefined) {
      setSpecialParams({
        isReconGL: glSummaryReportPageFilter.isReconGL,
        reconGLType: glSummaryReportPageFilter.reconGLType,
        reconGLFor: glSummaryReportPageFilter.reconGLFor,
        reconGlId: glSummaryReportPageFilter.reconGlId,
        statementType: glSummaryReportPageFilter.statementType
      });
    }
  }
}, [glSummaryReportPageFilter]);
```

## branchIds in navigation state must be a comma-separated string
`getPreselectedBranchArrOptions(stringBranchIds, branches)` calls `.split(',')`. Passing an array causes "split is not a function":
```js
// WRONG — array of objects
branchIds: [{ label, value }]

// CORRECT — comma-separated string
branchIds: isActiveBranchConsolidated
  ? availableBranches?.map((b) => b?.value)?.join(',')
  : activeBranch?.branchId?.toString()
```

## branchIds restoration guard in filter useEffect
Only call `setValue('branchIds', preSelectedBranches)` when non-empty. When empty (e.g. incoming filter has no branchIds), skip — let `defaultValues` active-branch survive:
```js
if (preSelectedBranches?.length > 0) {
  setValue('branchIds', preSelectedBranches, { shouldDirty: true });
}
```

## Filter keys in use (re-checked 2026-11-08 against `useReportNavigation('<key>')` calls)
| Report page | filterKey |
|---|---|
| `TrialBalanceReport.jsx` | `trialBalanceReportPageFilter` |
| `LedgerReportSummary.jsx` | `glSummaryReportPageFilter` |
| `LedgerReportGeneral.jsx` | `generalLedgerReportFilter` (most drill-down target; an incoming filter opens its own ledger tab and auto-runs, see [[report-filter-revamp]]) |
| `SummaryReport/GeneralReportDetails.jsx` | `indicatorWiseReportFilter` (Supplier/Customer/Employee/Feeder-wise summary reports navigate into it) |
| `CustomerWiseBalance.jsx` / `SupplierWiseBalance.jsx` | `customerWiseBalanceFilter` / `supplierWiseBalanceFilter` |
| `EmployeeWiseBalance.jsx` / `FeederWiseBalance.jsx` | `employeeWiseBalanceFilter` / `feederWiseBalanceFilter` |
| `CustomerLedgerReport.jsx` / `SupplierLedgerReport.jsx` | `customerLedgerFilter` / `supplierLedgerFilter` |
| `LedgerReport.jsx` | `ledgerReportPageFilter` |
| `GLmodule/Voucher365List.jsx` | `batchVoucherListFilter` |
| `src/revenue/.../RevenueTransactionLog.jsx` | `revenueTransactionLogFilter` |

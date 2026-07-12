# API Payload Guards

## metaData empty string causes backend 500
Backend returns 500 on `metaData: ""` but works with `metaData: "{}"` or a real JSON string. Omit the key entirely when falsy.

Applied in `src/accounting/pages/reports/LedgerReportGeneral/LedgerReportGeneralPreview.jsx`:
```js
const { metaData, ...restModel } = modelMappedData;
filterPageWith({
  ...restModel,
  referenceCode: restModel?.referenceCode?.toString(),
  ...(metaData ? { metaData } : {})   // key omitted when null / "" / undefined
});
```

## Pattern: strip falsy optional keys before API call
When the backend treats an empty string differently from a missing key, destructure and conditionally re-spread:
```js
const { fieldName, ...rest } = payload;
apiCall({ ...rest, ...(fieldName ? { fieldName } : {}) });
```

**Root cause:** `mapFormToModel` fills missing form values with the `reqModel` defaults (e.g. `metaData: ''`). Those defaults are correct for form initialisation but must be stripped before the network call when the backend rejects empty strings.

## Ongoing int-ID → GUID migration: check yup schemas, not just the API call

Several ID fields across the app (dimension IDs, `fiscalYearId`, `budgetHeadIds`, etc. — see [[dynamic-dimensions-cross-report]]) are being migrated from integer PKs to GUID strings. When a field converts, the yup validation schema must change too, not just the payload mapping:
```js
// WRONG — leftover from when the field was an int PK
fiscalYearId: yup.number().typeError('Fiscal Year is required').required(...)
budgetHeadIds: yup.array().of(yup.object().shape({ value: yup.number() }))

// CORRECT — GUID is a string; number()/typeError() silently fails validation
fiscalYearId: yup.string().required('Fiscal Year is required')
budgetHeadIds: yup.array().of(yup.object().shape({ value: yup.string() }))
```
Applied in `src/accounting/components/reports/BudgetReport.jsx`. When touching any report/form filter, check whether the option values it validates are still `number()` while the backend now returns GUIDs — the symptom is usually a validation error that blocks submission even though the visible dropdown value looks correct.

## Same migration also breaks raw numeric comparisons, not just yup schemas
`src/security/components/MenuAction/MenuActionAddUpdateModal.jsx` had:
```js
const isUpdating = menuActionId > 0;   // WRONG once menuActionId is a GUID
```
`guid > 0` coerces the string via `Number(guid)` → `NaN`, and `NaN > 0` is always `false` — no error thrown, it just silently never becomes `true`. The modal stayed stuck in "Add" mode forever (update mutation branch dead, edit-hydration never fired). Fixed with a truthy check instead:
```js
const isUpdating = Boolean(menuActionId);
```
When a field migrates int→GUID, grep for `> 0`, `< 0`, `=== 0`, `parseInt`/`parseFloat` against it in addition to checking yup schemas — these evaluate to `false`/`NaN` against a GUID string with nothing to flag the mistake.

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

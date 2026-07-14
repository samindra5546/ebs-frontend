# Voucher Type Wise COA Map — Dynamic Dimension Columns

## What changed

`VoucherTypeParticularMapCreate.jsx` has two tables:

1. **"New Map"** (bottom, editable form) — already built its dimension columns/inputs dynamically from `useCompanyDimensions()`.
2. **"Existing Voucher Type Wise COA Map"** (top, read-only preview) — previously used 4 **hardcoded** columns (`profitCenterName`, `businessCenterName`, `departmentSetuoName`, `financialCenterName`) that no longer matched the actual configured dimensions (SBU, City, Zone, HUB, etc.).

The read-only table's columns are now generated the same dynamic way as the form table, and its row values are resolved from the API's `dimensionItem` map.

## Where the data comes from

**Dimension config** — `useCompanyDimensions()` (`src/accounting/components/DynamicDimensions/useCompanyDimensions.js`), backed by `API.CompanyDimensions_DD`. Each configured dimension has a GUID `id` and a display `label`:

```js
dimensionFields = [
  {
    id: '07b32d2a-12c5-4258-a297-34fefd393a9a',
    label: 'City',
    name: 'dimension_07b32d2a-12c5-4258-a297-34fefd393a9a',
    displayFieldNameKey: 'dimension_07b32d2a-12c5-4258-a297-34fefd393a9a_name'
  },
  { id: 'd4d5fcd7-...', label: 'Zone', ... },
  { id: 'e75d6b33-...', label: 'SBU',  ... },
  { id: 'ebf5b92a-...', label: 'HUB',  ... }
]
```

**Row data** — `API.GET_OPERATION_TYPE_MAP` returns each row with a `dimensionItem` object, keyed by that same dimension GUID:

```json
"dimensionItem": {
  "07b32d2a-12c5-4258-a297-34fefd393a9a": { "id": "c0536716-...", "name": "Dhaka" },
  "d4d5fcd7-0f1d-46fd-ba77-6c0803f27f33": { "id": "e47a4ba9-...", "name": "North" },
  "e75d6b33-2d4d-42e4-a6ff-9ca3f26a1a18": { "id": "c7a31aea-...", "name": "Gulshan 1" },
  "ebf5b92a-b122-48b5-9360-b22f8cd11e88": { "id": "32d1948d-...", "name": "foodi mart" }
}
```

## The join key: dimension `id`

The dimension's GUID (`dim.id`) is what links config to data — it's both a key in `dimensionFields` and a key inside every row's `dimensionItem`.

### 1. Resolve names per row (`transactionDataTransform`, ~line 380)

For every configured dimension, look up its `id` inside the row's `dimensionItem`, pull out `.name`, and store it under a flat, dimension-specific field:

```js
const dimensionNameFields = {};
dimensionFields.forEach((dim) => {
  dimensionNameFields[dim.displayFieldNameKey] =
    item?.dimensionItem?.[dim.id]?.name ?? '';
});

return {
  ...item,
  ...dimensionNameFields,
  // ...other mapped fields
};
```

Using the example data above, for the "Security Deposits" row this produces:

```js
{
  ...item,
  'dimension_07b32d2a-..._name': 'Dhaka',       // City
  'dimension_d4d5fcd7-..._name': 'North',       // Zone
  'dimension_e75d6b33-..._name': 'Gulshan 1',   // SBU
  'dimension_ebf5b92a-..._name': 'foodi mart'   // HUB
}
```

### 2. Build columns from the same config (`headings`, ~line 556)

```js
const headings = [
  { label: 'Account Code', key: 'accountCode' },
  { label: 'Account Number', key: 'accountNo' },
  { label: 'Account Name', key: 'accountName' },
  ...dimensionFields.map((dim) => ({
    label: dim.label,               // column header text, e.g. "City"
    key: dim.displayFieldNameKey     // which row field to read, e.g. "dimension_07b32d2a-..._name"
  })),
  // ...Identifier Required, Is Debit
];
```

`CommonTable` renders each cell as `row[heading.key]`. Because the transform wrote the resolved name under exactly that same key, each column automatically shows the right value — e.g. the "City" column reads `row['dimension_07b32d2a-..._name']` → `'Dhaka'`.

### 3. Re-run the transform once dimensions load

`dimensionFields` comes from an async API call, so the effect that builds `existingMap` was given `dimensionFields` as a dependency (in addition to `operationVoucherTypeList`) — otherwise the first transform could run before the dimension config arrives and produce blank columns:

```js
useEffect(() => {
  const temp = transactionDataTransform(operationVoucherTypeList?.data);
  setExistingMap(temp);
  setMappedCModuleWiseTransactionDetails(temp);
}, [operationVoucherTypeList, dimensionFields]);
```

## Result

Adding, removing, or renaming a configured company dimension (SBU, City, Zone, HUB, or any future one) now automatically changes both:
- the "New Map" form's input columns (already worked before this change), and
- the "Existing Voucher Type Wise COA Map" preview table's columns and values,

with no further code changes required in this file.

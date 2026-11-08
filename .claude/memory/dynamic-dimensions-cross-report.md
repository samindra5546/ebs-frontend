# Dynamic Dimension Filters — Cross-Report Navigation

## Linked vs flat items — decided by the mapping setup (2026-10-26)
Dimension items cascade parent → child only when the item mapping
(`/dimension-item-mapping`) is configured. Otherwise every dimension's items are
independent and each dropdown lists all of them. The client asked for this:
a company that never maps items must not be forced into a cascade.

- **Signal:** CommonSetup `StatusAndData`, section
  `CompanyDimensionItemsMapping`, `status` from the backend's
  `SetupSectionStatus` enum (mirrored as `SETUP_SECTION_STATUS` in
  `systemSetupConfig.js`). `resolveDimensionMapping` (setupStatusResolver.js)
  turns it into `{ isKnown, isLinked }`; `SystemSetupStatusProvider` exposes it
  as `dimensionMapping` — same request the System Health page already makes.
- **Only an explicit `NotConfigured` is flat.** Failed request, missing section,
  `Error`, anything unrecognised → linked (user decision). Linked on an unmapped
  company only empties the child dropdowns; flat on a mapped one would let
  users save combinations the mapping forbids.
- **Applied in ONE place:** `useCompanyDimensions` sets `parentId: null` on every
  field when flat. Every consumer derives its cascade from `field.parentId`
  (root preload in `useDimensionOptions`, `clearChildren`, the child filter in
  the change handler, `getOptions(id, watch('dimension_<parentId>'))`, the
  `if (!dim.parentId) return` restore effects), so none of them changed. The
  dimension ORDER still follows the chain. Fields are withheld (and
  `dimensionLoading` stays true) until the status is known, so nothing mounts
  in one mode and switches.
- **`hierarchy: 'always'`** opts out — used only by `DimensionItemMappingForm`,
  the screen that creates the links.
- Backend does not validate child-under-parent on save.
- **Voucher payload in flat mode carries the whole chain** (user decision
  2026-10-26): when a row has at least one dimension selected, every dimension
  it left empty is sent as `{ id: null, name: null }`, keys in chain order — the
  backend reads the dimension dependency from the payload, while no item is
  mapped. `useCompanyDimensions` returns `flatDimensionIds` (chain-ordered ids,
  `null` when linked) → `buildDimensionItem(item, prefix, fillDimensionIds)`,
  passed by batch (`mapTransactionsForApi`, Dr and offset legs) and single
  voucher (`useVoucherSubmit`, create + update). Linked mode is byte-identical to
  before (proven old-vs-new). A row with nothing selected stays `{}`. NOT applied
  to report/dashboard filters (`dimensionResolver`) — a null there could read as
  "filter where empty" — nor to the OTA particular mapping
  (`VoucherTypeParticularMapCreate`).
- Mode follows the provider's refresh: leaving `/dimension-item-mapping`
  refreshes it, so a new mapping applies on the next navigation.

### Mapping screen changes (2026-11-05)
- **`isMappingConsidered`** (`useDimensionOptions({ dimensions, isMappingConsidered })`):
  appended to `CompanyDimensionsItems_DD` ONLY when a boolean is passed, so
  every other caller's request is unchanged. `DimensionItemMappingForm` passes
  `false`: it needs every item of each dimension, and letting the saved mapping
  narrow the lists would hide exactly the items being mapped.
- **Empty mapping is a valid save** (user decision, `c11cce759`): the screen maps
  AND unmaps, so removing every row and submitting sends `[]`, after a warning
  confirm ("Remove all mappings?"). The old "Add at least one mapping" block is
  commented out, not deleted. Saving `[]` should flip the company back to flat
  mode via the setup status above (backend reports `NotConfigured`); that
  round trip is not verified here.

**`useDimensionOptions` de-dupe fix, same day:** the "already fetched" check read
`optionsMap` state through the closure while the in-flight flag lived in a ref
and cleared on settle — an effect from a render in between refetched the same
list (seen on the mapping screen even before this change; flat mode, which
preloads every dimension at once, made it common). The cache is a ref now and
`ensureOptions` has a stable identity.

> **Superseded 2026-11-05:** the per-filter restore effects described in the
> next paragraph were replaced by the shared `useDimensionCascade` hook, and
> `Forms.jsx` was deleted (see [[report-filter-revamp]]). The hook's effect
> already depends on `dimensionFields`, so the reload fix lives on inside it.
> The LedgerSummaryReportFilter TDZ trap no longer exists.

**Restore after a hard reload — FIXED 2026-10-26:** the child-restore effect in
`TrialBalanceReportFilter`, `LedgerSummaryReportFilter` and
`LedgerReportGeneral/Forms.jsx` was keyed only on `resolvedDimensions`, so it ran
once at mount. After an F5, `dimensionFields` was still loading then, the effect
found nothing to load and never re-ran: in linked mode the restored child
dropdowns showed blank (confirmed on the pre-change baseline for Trial Balance).
In-app Back worked only because the dimension list was already cached. All
three now also depend on `dimensionFields`; verified reload + in-app, both
modes. **Trap in LedgerSummaryReportFilter:** that effect sits ABOVE its
`useDimensionOptions` call, so `ensureOptions` must stay out of its deps array —
naming it there reads the `const` during render, before initialisation (TDZ
crash; eslint here does not catch it). The voucher edit path
(`useDimensionsField`) already listed `dimensionFields` and was never affected.

## dimensionItem shape (API param)
Dimension selections are serialised as a JSON string under `dimensionItem` (renamed from `metaData` — backend contract change, see [[api-payload-guards]]):
```js
// { [dimId: GUID]: { id: selectedItemId: GUID } }  — all GUIDs, NOT integers
dimensionItem: '{"9753c22c-...":{"id":"725e7c41-..."},...}'
```
Produced by `dimensionResolver(formData)` in `src/accounting/components/GLmodule/Helpers365/initialConfiguration.js`. Same file also exports `buildDimensionItem`/`reverseDimensionItem` (renamed from `buildMetaData`/`reverseMetaData`) for the voucher row round-trip (submit-build / edit-hydrate).

## resolvedDimensions (hook output)
`useReportNavigation` parses `dimensionItem` synchronously:
```js
resolvedDimensions = {
  'dimension_9753c22c-...': '725e7c41-...',
  // { 'dimension_<dimId>': selectedItemId (GUID string) }
}
```
Empty object `{}` when no `dimensionItem` present. No network calls in the hook.

## What AccReactSelectInputController stores in RHF
`valueKey: 'id'` → stores the GUID string only, NOT the full option object. `setValue('dimension_<id>', guidString)` is the correct call.

## Filter restoration pattern (since 2026-11-05: `useDimensionCascade`)

Used by Trial Balance, Ledger Summary, General Ledger (`LedgerFilterForm`),
Financial (`useFinancialReportForm`), Transaction Report, InvoiceListFilters,
DashboardFilters.

### 1 — the caller still applies the VALUES
```js
useEffect(() => {
  if (!isEmptyObject(filtering)) {   // MUST use isEmptyObject — {} is truthy
    // ... setValue for regular fields ...
  }
  Object.entries(resolvedDimensions).forEach(([key, value]) => setValue(key, value));
}, [filtering, resolvedDimensions]);
```
(General Ledger instead spreads `resolvedDimensions` into its form's initial
values via `buildInitialValues`.)

### 2 — the hook loads the restored values' CHILD OPTIONS
`setValue` bypasses `onChangeHandler`, so children's options are never fetched
by it. Pass the parsed dimensions to the hook instead of hand-writing an effect:
```js
const { getDimensionOptions, handleDimensionChange } = useDimensionCascade({
  dimensionFields, watch, setValue,
  restoredDimensions: resolvedDimensions // null/{} when nothing to restore
});
```
Its effect depends on `[restoredDimensions, dimensionFields, ensureOptions]`, so
it re-runs when the fields arrive after a hard reload. `handleDimensionChange`
is the dropdown's `onChangeHandler` (clears descendants, loads children);
`getDimensionOptions(field)` gives the options for the parent's current item.

## Key hooks
| Hook | File | Role |
|---|---|---|
| `useReportNavigation` | `src/accounting/hooks/useReportNavigation.js` | Parses dimensionItem → `resolvedDimensions` |
| `useCompanyDimensions` | `src/accounting/components/DynamicDimensions/useCompanyDimensions.js` | Field definitions; `ordered: true` gives parent-before-child order |
| `useDimensionOptions` | `src/accounting/components/DynamicDimensions/useDimensionOptions.js` | Per-instance options cache; `ensureOptions(dimId, parentItemId)` fetches child options; optional `isMappingConsidered` boolean |
| `useDimensionCascade` | `src/accounting/components/DynamicDimensions/useDimensionCascade.js` | Report-filter cascade on top of `useDimensionOptions`: change handler, options getter, restore-children effect |

## Carry-forward (navigating TO a report)
Spread `...queryParams` as base of `targetFilters` so `dimensionItem` travels automatically:
```js
navigateTo(route, {
  targetFilterKey: 'glSummaryReportPageFilter',
  targetFilters: { ...queryParams, accountNumber: row.accountNo, ... },
  selfFilters: { ...queryParams, ...specialParams },  // include dimensionItem + extra state
  selfRowIdentity: row.id,
});
```

## dimensionItem on the General Ledger report (rewritten 2026-11-05)
The old `baseModel` in `GeneralLedgerReportFilter` (which had to list
`dimensionItem` explicitly) is gone. `buildLedgerParams` in
`ledgerReportConfig.js` strips the `dimension_*` form keys and sends
`dimensionItem: JSON.stringify(dimensionResolver(data)[0])`, or `null` when no
dimension is picked. Restoration comes from `resolvedDimensions` spread into
the form's initial values. See [[report-filter-revamp]].

## Dashboard variant uses capital-case `DimensionItem`
`DashboardFilters.jsx` / `useDashboardData.js`'s `useDashboardSummary` build/consume the same JSON payload but under `DimensionItem` (capital D — matches that endpoint's existing `FromDate`/`ToDate` casing convention), not the lowercase `dimensionItem` used everywhere else. Same shape, different key casing — don't conflate the two when touching either.

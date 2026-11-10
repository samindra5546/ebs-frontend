# Asset Management Module — Development Guide

Everything needed to build a new feature under `src/assetManagement/` in the existing style, without breaking conventions. Read this first before touching the module.

## Module plumbing / isolation
- Routes mount in `App.jsx` under `AuthorizedOutlet` → `AssetManagementAdminOutlet` → `AssetManagementRoutes`, all at `path: ''` — **no per-module URL prefix** (routes are top-level, e.g. `/asset-category`, `/asset-category/create`, `/asset-category/update`).
- `src/outlets/AssetManagementAdminOutlet.jsx` provides an isolated `QueryClientProvider` using `assetManagementQueryClient` (its own React Query client, `refetchOnMount: true`).
- **Base-URL isolation:** every asset hook talks through `src/assetManagement/Utils/assetManagementAxiosInstance.js` → `ASSET_MGMT_BASE_URL` (from `src/constants/ServerEndpoints.js`). Do NOT route asset data through `accountingAxiosInstance`. (Exception already in the code: cross-module GL/Chart-of-Account lookups deliberately hit the accounting instance — e.g. `CategoryManagementInfo.handleEdit`, `SubCategoryCreateOrModify`'s `useGET2`. That's intentional GL access, not the pattern for asset entities.)

## The vertical slice — every entity is the SAME 6 files
Reference entity: **Category** (SubCategory / Supplier / UnitOfMeasurement are identical in shape).

| Concern | File | Notes |
|---|---|---|
| Route entry (thin) | `pages/AssetConfiguration/<Entity>List.jsx` | ~13 lines; just renders the Info component |
| **List screen** | `components/<Entity>ManagementInfo.jsx` | table + search + card header + delete |
| **Create+Update form** | `components/<Entity>CreateOrModify.jsx` | ONE component handles both modes |
| Validation | `components/centralConfiguration/<entity>ManagementAddSchema.js` | yup schema |
| Endpoints | `api/endPoint.js` | one shared `API` object, prefix `api`; add `ADD_/_LIST(GetAll)/UPDATE_/DEL_/DROPDOWN_` |
| Breadcrumb labels | `Utils/breadcrumbText.js` | add a `<entity>Management` block |

Routes (`AssetManagementRoutes.jsx`), all `lazy()` via `@loadable/component`:
```
{ path: 'asset-<entity>',         element: <EntityList /> }
{ path: 'asset-<entity>/create',  element: <EntityCreateOrModify /> }
{ path: 'asset-<entity>/update',  element: <EntityCreateOrModify /> }
```

## LIST component pattern (`<Entity>ManagementInfo.jsx`)
- Permissions: `const { hasViewPermission, hasAddPermission } = useAccessPermission();`
- State: `searchLayout`, `searchValues`, `page` (default 1), `size` (default 20).
- `useIsSearching(searchValues)` → force `PageNumber=1` while filtering.
- Data: `useGET(API.<X>_LIST + \`?PageNumber=${isSearching?1:page}&PageSize=${size}\`, searchValues, hasViewPermission)` — 3rd arg (condition) gates the fetch on view permission; `searchValues` becomes the axios `params`.
- `headings = [{ label, key, className?, style?, render?(value, item) }]`.
- `actionIcons = [{ icon, handler, bgColor: 'btn-warning'|'btn-danger', tooltip, componentCode: AccountingComponentCode.Update|Delete }]`.
- Delete: `useDelete(API.DEL_<X>, onSuccess)` → `deleteConfirmation().then(r => r.isConfirmed && mutate(id))` (from `flight/helpers/swalConfirmations`).
- `onSuccess = (msg) => { notifySuccess(msg); refetch(); }`.
- Layout: `<AccPageTitle motherMenu activeMenu />` + Bootstrap card + `<CommonCardHeader title handleAdd setSearchLayout searchlayout refetch disabledFilter={!hasView} disabledAdd={!hasAdd} />` + `(searchLayout && hasView) && <CommonFilterFields fields getSearchFieldsValue={setSearchValues} searchValues refetch />` + `hasViewPermission ? <CommonTable ... /> : <UnauthorizedError />`.
- Navigation: `handleAddBtn` → `navigate('create', { state:{ data:{}, mode:'create' } })`; `handleEdit(row)` → `navigate('update', { state:{ data:<row+extra>, mode:'update' } })`. No IDs in the URL — the row object travels in router `state`.

## FORM component pattern (`<Entity>CreateOrModify.jsx`)
- Read mode: `const MODE = location.state?.mode; const INFO = location.state?.data;`
- RHF setup:
```js
useForm({
  resolver: yupResolver(<schema>),
  defaultValues: { isActive: false },
  values: { ...mapped from INFO }   // use `values` (reactive) for edit population, NOT defaultValues alone
})
```
- Mutations: `usePost(API.ADD_<X>, onSuccess)` + `usePut(API.UPDATE_<X>, onSuccess)`.
- `onSuccess = (msg) => { notifySuccess(msg); fnClear(); navigate(-1); }`.
- `onSubmit(data)` branches on MODE: create → `AddX({...mapped})`; update → `UpdateX({ id: INFO.id, ...mapped })`. Rename fields via destructuring aliases (`categoryName: name`).
- `fields = [{ label, name, type, placeholder, required, ...typeSpecific }]` mapped to `<CommonInputFields control errors {...field} />`.
- Layout: `<AccPageTitle motherMenu activeMenu isBack subMenus={[MODE==='update'?UPDATE:CREATE]} />` + card (header = title only, NO back button - see "Back navigation" below) + `<form onSubmit={handleSubmit(onSubmit)}>` with a Reset button (danger, calls `fnClear`) and a Save/Update button (success, submit); both disabled while `addInProgress || updateInProgress`.

## CRUD hooks (all in `src/assetManagement/hooks`, all on ASSET base URL)
- `useGET(endpoint, queryParams, condition)` → `{ data, isLoading, isError, error, refetch }`. Data shape: `data.data` = rows, `data.totalPages` = paging.
- `usePost(endpoint, onSuccess, errHandler?)` → `{ mutate, isLoading }`; `onSuccess(message, data)`.
- `usePut(endpoint, onSuccess)` → `{ mutate, isLoading }` (PUT body includes `id`).
- `useDelete(endpoint, onSuccess, onError?)` → `mutate(id)` (DELETEs `${endpoint}/${id}`).
- `use-lazy-get.hook.js` → GET enabled only when `id` is truthy.
- `use-download-excel.js` → POST `responseType:'blob'`, triggers a file download.
- `useIsSearching(searchValues)` → true if any search value set.
- `useAccUrlPagination` / `useClickOutside` / `useAccessPermission` — utilities ported from accounting.
- Toasters: `notifySuccess` / `notifyError` from `flight/components/SharedLayouts/Toaster`.

### Hook drift (fix before relying on these)
Asset's `use-get` / `use-post` / `use-delete` have drifted BEHIND accounting's:
- `use-get` lacks `isFetching` and `noCache`.
- `use-post` lacks `mutateAsync` and **`isMultipart`** → **file-upload features need this added first.**
- `use-delete` is the old single-`id` form (accounting's supports `{ id, params }`).

## Shared asset helpers — use these, don't re-declare them (2026-10-27)
Page configs used to carry their own copies of the same small helpers
(`AssetDisposal.config.js` and `AssetMaintenance.config.jsx` had identical
`nameWithCode`/`getEnumName`/`toIsoOrNull`/`toNumberOrNull`/…). They now live in
one place; import from there in any new asset page.

**`@assetManagement/Utils/assetCommon.js`** (pure, no React):
| Helper | Does |
|---|---|
| `firstDefined(...v)` | first value not `undefined`/`null`/`''` |
| `hasValue(v)` | not `null`/`undefined`/`''` (0 counts as a value) |
| `normalizeText(v)` | trimmed lower-case string, `''` for nullish |
| `nameWithCode(name, code)` | `"Name (Code)"`, or whichever exists |
| `toEnumOptions(items)` | backend enum list → `{ value, name }` (`id`/`label`/`text` fallbacks) |
| `getEnumName(options, value)` | option name for a value (string-compares, so `4` == `"4"`) |
| `findEnumValueByName(options, keyword)` | value of the first option whose name contains `keyword` |
| `enumNameIncludes(options, value, keyword)` | does that value's NAME contain `keyword` |
| `toNumberOrNull(v)` | `''`/nullish/NaN → `null`, else number |
| `toAmount(v)` | NaN → `0`, else number (for display/sums of `"1500.00000"` strings) |
| `sumAmounts(...v)` | sum, empty counted as 0, rounded to 2 dp |
| `toIsoOrNull(date)` | local calendar day → `YYYY-MM-DDT00:00:00.000Z` (payload dates) |
| `parseDateOnly(str)` | backend zone-less date → local `Date` of that day (picker hydration) |
| `TONE` / `NEUTRAL_TONE` | `{ rgb, text }` colour pairs: SUCCESS, DANGER, WARNING, INFO, NEUTRAL |
| `STATUS_NAME_TONES` / `toneByName(name, rules?)` | colour by status NAME keyword (complet/approv → green, cancel/reject → red, progress/pending → amber, open/draft → blue, hold/close → grey); first match wins, pass your own `rules` to override |

**`@assetManagement/components/StatusPill.jsx`** — `<StatusPill tone={toneByName(name)}>{name}</StatusPill>`,
the tinted pill with a dot used on maintenance list/details.

**Rule: backend enum values are data, never hard-code their numbers.** Decide
status by option NAME (`enumNameIncludes(options, value, 'complet')`,
`toneByName(name)`), as maintenance does for Completed.

`AssetDisposal.config.js` and `AssetMaintenance.config.jsx` **re-export** the
helpers other pages already imported from them (`nameWithCode`, `getEnumName`,
`toIsoOrNull`, `toAmount`, `parseDateOnly`, `NEUTRAL_TONE`, `StatusPill`,
`toEnumOptions`, `findEnumValueByName`, `hasValue`), so existing imports keep
working. New code should import from `assetCommon` / `StatusPill` directly.
Still page-local on purpose: `toUnitOptions`, `toRegistrationOptions`, the
voucher-preview mappers (disposal), and the maintenance payload builders.

## Shared UI building blocks (reused from accounting/flight)

### CommonInputFields (`accounting/components/common/CommonInputFields.jsx`)
Polymorphic field via a `_components[type]` map, wrapped in `CustomFieldLayout` (label/required/error/floatingLabel/helpingText). Always pass `control`, `errors`, `name`, `label`, `type`. Supported `type`s:
- Text: `text`, `number` (right-aligned), `labelText`, `textarea`, `htmlTextarea`.
- Boolean: `status` (standard Active/Inactive toggle), `checkbox`, `booleanRadio`.
- Date: `date`, `datePicker` (supports `min`/`max`/`weekEnds`/`holidays`).
- Select: `dropdown` (static `options`), `autocomplete` (`options` or `asyncOptionsUrl` + `dataLabel`/`dataValue` + `getSelectedValue(obj)` callback), `searchableDropdown` (async react-select via `asyncOptionsUrl`), `creatableSearchableDropdown`, `searchableMultiselectDropdown`, `accCustomSearchableMultiselectDropdown`.
- Groups/misc: `radioGroup`, `checkboxGroup`, `color`.
- Extra flags: `disabled`, `required`, `floatingLabel`, `noBottomMargin`, `nestedData`, `onChangeCustom`, `onChangeHandler` (fires after value set — for cascades), `onKeyPress`, `helpingText`.

### CommonTable (`accounting/components/common/CommonTable.jsx`)
Props: `headings`, `data` (`data.data` rows, `data.totalPages`), `isLoading`, `actionIcons`, `page/setPage/size/setSize` (pass `page={0} size={0}` and no setters for an unpaginated table - the pager shows only when all four are set; `disablePagination` was removed 2026-11-03), `enableSearch` (in-table client search), `isActionSticky`, `highlightedRow`, `checkPermission`, `showTopRow`, `children`.
- `actionIcons[]`: `{ icon (node|fn(item)), handler(item), bgColor, tooltip, componentCode, isShow?(item), disableHandler?(item) }`. Each action button is wrapped in `PermissionWrapper componentCode` → hidden without that code.
- Auto SL column; pagination = page-size `<Select>` (10/20/50/100/500/1000) + `ReactPagination totalPages={data.totalPages}`; `TableLoaderSkeleton` while loading; `TableNoDataFound` when empty.

### CommonCardHeader (`accounting/components/common/CommonCardHeader.jsx`)
`title`, `handleAdd`, `searchlayout`/`setSearchLayout`, `refetch`, `disabledAdd`, `disabledFilter`, `enableExport`/`handleExport`/`excelIsLoading`, `showCardBadge`/`badgeContent`, `showList`/`showListAction`. Wire `disabledAdd`/`disabledFilter` from permissions.

### CommonFilterFields (`accounting/components/common/CommonFilterFields.jsx`)
`fields`, `getSearchFieldsValue` (setter), `searchValues`, `refetch`. Filter field `type`s: `text` (default), `status`, `date`, `autocomplete`, `searchableMultiselectDropdown` (`defaultAllSelect`, `clearOnChange`). Submits `getSearchFieldsValue(payload)`; reset → `getSearchFieldsValue({})`.

### AccPageTitle (`accounting/components/common/AccPageTitle.jsx`)
Breadcrumb + document title, rendered through `OdooControlPanel`. `motherMenu`, `activeMenu`, `subMenus=[]`, `isBack` (back arrow → `navigate(-1)`), `isBackCallback` (fixed destination; the arrow shows when either is set). Every asset page uses this; flight's `PageTitle` is not used in the module (corrected 2026-11-10 - an older version of this guide said the opposite).

### Back navigation — the control-panel arrow, never a card-header button (user rule, 2026-11-10)
Every module (accounting, requisition, now asset) goes back the same way: the
arrow (`data-testid="cp-back"`) at the left of the breadcrumb, switched on by
`isBack` / `isBackCallback` on `AccPageTitle`. The card header carries the
title plus real page actions only (Filters, Add Cost, Cost History, Asset
Registration...). The asset module used to put a "Back to List" (`BsArrowLeft`)
button at the right of the card header on every create / update / details /
other-cost page; all 18 were removed and replaced by the arrow.
- Plain `isBack` where the button did `navigate(-1)` (almost all).
- `isBackCallback={() => navigate('/asset-registration')}` on
  `AssetRegistrationOtherCost` - its only back button went to that route.
- `AssetOtherCostHistory` had both "Back" (history) and "Back to List"
  (route); now just `isBack`.
- List pages and menu-entry pages get NO arrow (nothing to go back to).
- Left alone on purpose: `navigate(-1)` after a save / in Cancel, and the
  maintenance closed-work-order Swal's "Back to List" confirm button.
**New asset pages: add `isBack` to `AccPageTitle`; don't put a back button in
the card header.**

### SearchModal (`accounting/components/common/SearchModal.jsx`)
GL/Chart-of-Account picker. `show`, `onClose`, `size`, `criteria` ('p' = parent GL), `getItemFromParentGlTable(obj)`, `status`. Used beside `accParent`/`subsidiaryGl` fields via a BiSearch button.

## Permissions — triple enforcement
`useAccessPermission(componentCode?)` → `{ hasViewPermission, hasAddPermission, hasUpdatePermission, hasDeletePermission, hasDownloadPermission, hasPermission }`, derived from the current route's menu `componentCodes` via `useUserContext().getAuthorizedMenuByPath(path)`. Codes: `constants/PermissionComponentCode` → `AccountingComponentCode.{View,Add,Update,Delete,Download}`.
- **Fallback:** if the menu has NO componentCodes yet, ALL permissions return `true` (deployment transition) — permissions only bite once codes are assigned to that menu.
- Enforced at: (1) LIST — gate `useGET`, disable Add/Filter, show `UnauthorizedError`; (2) ROW ACTIONS — `actionIcons[].componentCode` hidden by `PermissionWrapper`; (3) anywhere — wrap a node in `<PermissionWrapper componentCode=...>`.

## Recipe: adding a new asset feature
1. Add endpoints to `api/endPoint.js` + labels to `Utils/breadcrumbText.js`.
2. Create `<Entity>ManagementInfo.jsx` (list), `<Entity>CreateOrModify.jsx` (form), `<entity>ManagementAddSchema.js` (yup), and a thin `<Entity>List.jsx`.
3. Register the 3 routes (`asset-x`, `/create`, `/update`) in `AssetManagementRoutes.jsx`.
4. Reuse `CommonTable` / `CommonInputFields` / `CommonCardHeader` / `CommonFilterFields` / `AccPageTitle` (with `isBack` on sub-pages) + the asset CRUD hooks (already on the asset base URL).
5. If the feature uploads files, first extend `use-post.hook.js` with `isMultipart` (see Hook drift).

## Asset Maintenance — business rules (rebuilt 2026-10-27)
`pages/AssetMaintenance/`: one asset GROUP, many units across any number of
asset names (`components/MaintenanceUnitLines.jsx`) - see "Asset picking by
group + name" below. Endpoints: `GetAll`, `Get/{id}`, `Add`, `Update` (PUT),
`PreviewVoucher`, `MaintenanceTypeDropdown`, `WorkOrderStatusDropdown`. No
Delete endpoint. (`AssetUnitsForMaintenance` / `ASSET_MAINTENANCE_UNIT_DROPDOWN`
is no longer called.)
- **Create** sends `units: [{ assetRegistrationDetailId, estimatedCost }]` only;
  Actual / Spare Parts are read-only.
- **Update**: Actual + Spare Parts are editable AND required only while the work
  order status is **Completed** (by name). Otherwise they are cleared, read-only
  and NOT sent — each unit is just `{ id, estimatedCost }`. When Completed each
  unit also sends `actualCost`, `sparePartsCost`, `totalMaintenanceCost`, all
  numbers (empty → 0, never null). Completion Date is required when Completed.
- Completed on Update → `PreviewVoucher` → voucher modal → Confirm calls Update.
  Any other status updates directly.
- **Closed guard**: `Get/{id}` returns `isEditable`; when false (fallback:
  saved status Completed/Cancelled) the Update page shows a non-dismissible Swal
  and returns to `/asset-maintenance` — prevents posting a second voucher. The
  list hides Edit by the same `isWorkOrderEditable`.
- Units can be deleted on Update by omission from `units` — backend semantics
  for a missing unit are unconfirmed.
- Response fields: record-level `assetNames`/`assetCodes` (comma lists, see
  below), `supplierCode`, unit `assetName`/`assetCode`, `isInWarranty`,
  `location`, `employeeName`/`employeeCode`. The Update screen shows only the
  read-only Asset Group (Asset Registration field removed by the user).
  `requestedByName`/`approvedByName` come back null, so Details falls back to
  the employee dropdown.
- Details (`AssetMaintenanceDetails.jsx`) loads `Get/{id}`; the list row only
  supplies the id.

## Asset picking by group + name — Revaluation / Disposal / Maintenance (2026-11-03)
User-specified flow on the three create pages (Other Cost deliberately NOT
changed yet). `EffectiveAssetRegistrationDropdown` is no longer called.
1. Asset Group → `AssetRegistration/AssetNameDropdown?assetGroupId=&isEffective=true`
   returns a bare string array (`["Apple Macbook","TechnoNext"]`), mapped to
   `{ id: name, name }`. **`isEffective: true` is our assumption** — swagger
   has the param but no description.
2. Asset Name → `AssetRegistration/EffectiveAssetUnitDropdown?assetGroupId=&assetName=`
   (same unit shape as before) feeds the line picker.
- **Changing Asset Name never clears the table** — users mix units from
  several names. Only changing Asset Group clears it (`key={assetGroupId}` on
  the lines component + `replace([])` / clear). Rows survive because each row
  keeps its own snapshot (revaluation/maintenance rebuild the picker label
  from the row; disposal stores full unit objects), and the hook stamps every
  option with the `assetName` it was fetched under.
- One shared hook: `@assetManagement/hooks/useAssetNameUnitOptions.js`
  (`{ assetGroupId, assetName, mapUnits, enabled }` → name options, unit
  options, loading flags, `hasAssetName`).
- **Payloads send `assetGroupId`, never `assetRegistrationId`** (swagger
  `AssetRevaluationAddDto` / `AssetDisposalAddDto` / `AssetMaintenanceAddDto`
  all require it and set `additionalProperties: false`). Revaluation must NOT
  send `reconGlId` — the DTO rejects it.

### Get/{id} and GetAll response shape changed to match
Swagger documents no response bodies for these — get a sample from the user
rather than guessing. Record level: `assetName` / `assetRegistrationCode` are
GONE, replaced by comma-joined `assetNames` and `assetCodes`. Every unit
carries its own `assetName`, `assetCode`, `assetRegistrationId`. All three
details pages show `assetNames` as title, group as subtitle, and a per-unit
"Asset" column = `nameWithCode(unit.assetName, unit.assetCode)`. Disposal list
shows Asset Names / Asset Codes / Units columns. **Not yet updated:** the
revaluation and maintenance LIST columns (still read old fields — waiting on
a `GetAll` sample), and the list filters still offer registration filters.

## Asset Renovation = `pages/WIPRegistration/` — `transDate` required (2026-11-03)
Route `asset-renovation`, code under `WIPRegistration`. Create AND update both
post `WIPRegistrationAddDto` to `PrepareTransaction` then `Confirm`; the DTO
requires `transDate` (backend 400 "Transaction Date is required." when
missing). Both forms now have a required Transaction Date picker (default
today) and `buildWipRegistrationPayload` sends `transDate: toIsoOrNull(...)`.
No weekend/holiday/financial-period limits on it yet.

## Asset Registration details — long text in a modal (2026-11-03)
Specification and Remarks use a local `LongTextValue`: > 150 chars → 3-line
clamp + eye button opening `CommonModal` (body min 12rem, max 60vh, scrolls).
User preferred the modal over an inline Show more toggle.

## Asset Group GL columns — Accumulated Depreciation = contra GLs only (2026-10-29)
User rule: the **Accumulated Depreciation GL** dropdown on Asset Group
Create and Update lists **only GLs with `isContraGL: true`** (accumulated
depreciation is a contra-asset account). The contra check is ADDED to the
existing filter, never a replacement (user correction): the GL must still be
Liability type and non-recon, AND contra.
- Rule lives in ONE place: `GL_FILTERS.accumulatedDepreciation = { accTypeIds: [Liability], isRecon: false, isContraGL: true }`
  in `@assetManagement/Utils/glAccountFilters.js`; `matchesGlFilter` gained an
  optional `isContraGL` check (undefined = don't care), so every other GL filter
  is unchanged.
- Both pages read it through `useFilteredGlOptions` (`ChartofAccount/GetByGLCode?getAll=true&isActive=true`).
- Update keeps a group's already-saved GL visible even if it is not contra
  (`withSavedGl`), so old groups still display. Pick a contra GL to change it.
- **Unconfirmed:** that `GetByGLCode` rows carry `isContraGL`. If the dropdown
  shows "No matching GL" on a company that has contra GLs, the field is missing
  from that response — a backend change, not a filter bug.
- Contra GLs are set up on Subsidiary GL create/update (`isContraGL` radio).

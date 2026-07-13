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
- Layout: `<PageTitle motherMenu activeMenu />` + Bootstrap card + `<CommonCardHeader title handleAdd setSearchLayout searchlayout refetch disabledFilter={!hasView} disabledAdd={!hasAdd} />` + `(searchLayout && hasView) && <CommonFilterFields fields getSearchFieldsValue={setSearchValues} searchValues refetch />` + `hasViewPermission ? <CommonTable ... /> : <UnauthorizedError />`.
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
- Layout: `<PageTitle motherMenu activeMenu isBack subMenus={[MODE==='update'?UPDATE:CREATE]} />` + card + `<form onSubmit={handleSubmit(onSubmit)}>` with a Reset button (danger, calls `fnClear`) and a Save/Update button (success, submit); both disabled while `addInProgress || updateInProgress`.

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
Props: `headings`, `data` (`data.data` rows, `data.totalPages`), `isLoading`, `actionIcons`, `page/setPage/size/setSize`, `disablePagination`, `enableSearch` (in-table client search), `isActionSticky`, `highlightedRow`, `checkPermission`, `showTopRow`, `children`.
- `actionIcons[]`: `{ icon (node|fn(item)), handler(item), bgColor, tooltip, componentCode, isShow?(item), disableHandler?(item) }`. Each action button is wrapped in `PermissionWrapper componentCode` → hidden without that code.
- Auto SL column; pagination = page-size `<Select>` (10/20/50/100/500/1000) + `ReactPagination totalPages={data.totalPages}`; `TableLoaderSkeleton` while loading; `TableNoDataFound` when empty.

### CommonCardHeader (`accounting/components/common/CommonCardHeader.jsx`)
`title`, `handleAdd`, `searchlayout`/`setSearchLayout`, `refetch`, `disabledAdd`, `disabledFilter`, `enableExport`/`handleExport`/`excelIsLoading`, `showCardBadge`/`badgeContent`, `showList`/`showListAction`. Wire `disabledAdd`/`disabledFilter` from permissions.

### CommonFilterFields (`accounting/components/common/CommonFilterFields.jsx`)
`fields`, `getSearchFieldsValue` (setter), `searchValues`, `refetch`. Filter field `type`s: `text` (default), `status`, `date`, `autocomplete`, `searchableMultiselectDropdown` (`defaultAllSelect`, `clearOnChange`). Submits `getSearchFieldsValue(payload)`; reset → `getSearchFieldsValue({})`.

### PageTitle (`flight/components/SharedLayouts/PageTitle.jsx`)
Breadcrumb + document title. `motherMenu`, `activeMenu`, `subMenus=[]`, `isBack` (back arrow → `navigate(-1)`), `isBackCallback`. Asset uses flight's `PageTitle`, NOT accounting's `AccPageTitle`.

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
4. Reuse `CommonTable` / `CommonInputFields` / `CommonCardHeader` / `CommonFilterFields` / `PageTitle` + the asset CRUD hooks (already on the asset base URL).
5. If the feature uploads files, first extend `use-post.hook.js` with `isMultipart` (see Hook drift).

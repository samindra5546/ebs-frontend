# Requisition lists: Maker / Approver mode (dashboard + Reports, 2026-11-08)

Shared: `src/requisition/utils/requisitionMode.js` (renamed from
`dashboardMode.js`, which was committed in `ed938719d` and then removed),
`components/common/RequisitionModeToggle.jsx` (+ `.module.css`).
Dashboard: `hooks/useDashboardListParams.js`, `pages/RequisitionDashboard.jsx`,
`components/requisition-dashboard/DashboardQuickInfo.jsx`.
Reports: `pages/RequisitionReports.jsx`, `RequisitionFilter/RequisitionFilter.jsx`.
The dashboard version was confirmed working by the user (commit `ed938719d`,
"Dashboard filter working now"); the move onto the shared module after that is
behaviour-identical. Reports work is uncommitted when written.

## Backend contract (GetAll, updated by backend 2026-11-08)
`GET /api/Requisition/GetAll` declares `CreatedBy` (uuid) and `IsApprover`
(bool) beside `ApprovedBy`, `NotifyTo`, `Status`, `DepartmentId`, ...
**`LoggedInId` / `LoggedInEmail` are never sent** (user: they complicate it).

## The rule (one implementation: requisitionMode.js)
- **Maker**: `CreatedBy=<me>` + `IsApprover=false`; the filter offers
  **Approver** (`ApprovedBy`, everyone but me).
- **Approver**: `ApprovedBy=<me>` + `IsApprover=true`; the filter offers
  **Requested By** (`CreatedBy`, everyone but me).
- The user's own side is never a field and never stored. `modeIdentity(mode,
  userId)` / `withModeIdentity(values, mode, userId)` add it per request and
  keep the other side only when it is NOT the user (case-insensitive GUIDs).
- Switching mode drops the user filter (it flips meaning), keeps the rest,
  goes to page 1. No request until `userId` is known.
- Toggle: `RequisitionModeToggle` (navbar's `.odoo-submodule-toggle`), test ids
  `dashboard-mode-*` / `report-mode-*`. Each page picks its default mode.

## Dashboard specifics
- Default **Maker** (`DEFAULT_DASHBOARD_MODE` in the hook). Toggle under the card
  header, outside the Filters panel.
- Tiles show only the mode's group (Maker "Raised by you", Approver "For your
  review"). "Notified to me" sends ONLY `status` + `NotifyTo=<email>` - no
  `ApprovedBy`, and **no `IsApprover` key at all** (user, 2026-11-09: a notified
  user may or may not also approve; `IsApprover=true` narrowed the list to the
  ones they approve, so the tile counted 3 and the list showed none). It is the
  one request without IsApprover. Tile and Filters search never combine (a tile click clears the
  filters; a filter search with any value clears the tile).
- Deleting a draft refetches `GetRequistionStatusCount` as well as the list
  (2026-11-09), so the tile counts drop at once. Every other count change comes
  back through navigation, and the requisition query client has
  `refetchOnMount: true`.
- Requisition Code is a typed, trimmed text input (the old dropdown listed only
  codes the user created; commented out with a dated note).
- **Everything is in the URL** so it survives View / Approval / Edit and back,
  refresh, browser Back: `mode` (omitted for Maker), tile `status`, Filters
  values as `f.<key>` (only `DASHBOARD_FILTER_KEYS`), `page`, `size`. The panel
  re-opens when the URL carries filters. `status` / `priority` come back as
  numbers (the searchable dropdown matches with `===`). No `mode` -> taken from
  the tile, so old `?status=pendingForMe` links open Approver.

## Requisition Reports specifics (user decision 2026-11-08)
- **Lands on: Approver mode + Status Approved + Created From/To = today**
  (`getReportFilterDefaults()` in RequisitionFilter.jsx, shared by the form's
  defaultValues, the page's first request and Clear). Toggle at the top of the
  filter card.
- No URL persistence: the page never navigates away (the table opens a modal).
- Fixed on the way: every request used to carry an empty `&CreatedBy=`, so the
  reports listed everyone's requisitions; the Department filter was sent as
  `Department` (GetAll wants `DepartmentId`) so it did nothing; blank dates went
  out as `RequiredDateFrom=`; a search returning nothing left the previous rows
  as the bulk-PDF source; a new search did not go back to page 1.
- Status options are normalised to numeric ids (default `STATUS_CODE_REF.approved`
  = 2 must match by `===`). **Unverified**: that the status dropdown's ids are
  those enum numbers - if Status shows empty on landing, check that response.

## Payment Status (2026-11-08)
`paymentStatusName` (from GetAll rows and Get/{id}; field name given by the
user, not checked against a response) shows as "Payment Status" in: the
dashboard table (after Status), the Reports table (after Status), the
View / Approval details facts (after Department, shared RequisitionViewDetails),
the Reports details modal (own row under Code / Priority / Status), and BOTH
PDF layouts. Empty shows "-" on screen, blank in the PDF.
- PDF (user, same day): **beside Purchase Reference** on one row
  (`Purchase Reference | value | Payment Status | value`, 4+4 spans); when the
  requisition has no reference, Payment Status takes that row alone at full
  width. Built once in `buildPartnerAndReferenceRows` / `paymentStatusCells`,
  shared by single and bulk. Checked in node: every header row 12 cells, both
  layouts, with and without a reference.
- View / Approval facts grid has FIXED columns now: 5 from 1200px (ten facts =
  two rows of five), 4 from 992, 3 from 576, 2 below - was auto-fill.
- In the PDF header table every value is left-aligned EXCEPT Status, which the
  user re-centred in `ed938719d` after a left-align pass - deliberate, keep it.

## Both lists are DataTable now (2026-11-08)
Dashboard was CommonTable, Reports SortingCommonTable. Both use DataTable with
ONE column set: `components/common/requisitionListColumns.jsx`
(`buildRequisitionColumns({ page, size, onStatusClick })`).
- Optional columns start UNCHECKED via `defaultHiddenColumns`
  (`requisitionHiddenColumns(mode)`): Partner Type, Partner Name, Purchase
  Reference, Advance Purpose always; **Requested By** too in Maker mode (it is
  the user) but shown in Approver mode. A mode switch re-applies the list.
- Subject uses DataTable's `CustomOverlay` (the old absolutely-positioned hover
  box was clipped by the table's scroll container). `CustomOverlay` itself was
  fixed: its hook ran AFTER an early `return null`, a hook-order crash when a
  cell's text goes empty -> filled.
- Reports' "In Amount" was `requisitionDetails[0].amount` (first line only);
  now `totalAmount` like the dashboard. Reports gained the dashboard's columns.
- Status chip: a button only when `onClick` is given (dashboard opens the
  approvers list); a plain `<span>` in Reports. Pointer/hover CSS scoped to
  `button.chip`.
- **Permissions:** the dashboard maps each action's code to its
  `useAccessPermission` flag and ANDs it into `isShow({ original })`
  (`permissionByCode` / `tableActions`). Since 2026-11-17 DataTable itself hides
  an action whose `componentCode` the user lacks (same rules), so that map is a
  second check - see [[voucher-list-permissions]]. DataTable still
  renders NO action without an `isShow` - Reports' View got `isShow: () => true`.
- `pageSizeOptions={DASHBOARD_PAGE_SIZES}` on the dashboard: DataTable's default
  list adds 2000, which the URL parser rejects (back to 10 on return).
- GetAll's paged envelope (confirmed by the user 2026-11-09):
  `{ data, totalRecords, currentPageNumber, pageSize, totalPages, hasNextPage,
  hasPreviousPage }` - so `totalRecords` is passed straight through. It matters:
  DataTable HIDES its whole pager unless totalRecords > 1. (A same-day fallback
  helper, `requisitionListTotal`, was removed once this was confirmed.)
- Test ids: `requisition-list` (dashboard), `requisition-report-list`.
- **`SortingCommonTable` was DELETED 2026-11-09** (user request). Its two users
  moved to DataTable: Requisition Reports and `accounting/pages/audit/GenericEntry.jsx`
  (dynamic columns from the picked table, none hidden by default, Edit/Delete
  given `isShow: () => true`, test id `generic-entry-list`). Its accounting
  endpoint returns the same paged envelope (`data.totalRecords`, confirmed by
  the user 2026-11-09), so its pager works as-is.

## Traps
- CommonFilterFields (dashboard) calls hooks in a loop over `fields`: field
  COUNT must stay constant. One user field is swapped per mode, plus
  `key={mode}`. RequisitionFilter (reports) has its own form - no such loop.
- CommonFilterFields "submits" its defaults once on mount; `getSearchValues`
  only clears the tile when the search has a value and never resets the page.

## Still to confirm with the backend
- `LoggedInId` must not be filled from the token when absent.
- `ApprovedBy=<me>` should match any requisition the user approves at any stage.

## Verified
eslint clean on every touched file (one older `hasAddPermission` warning);
esbuild bundles of both pages resolve every import; tile->mode mapping and
`withModeIdentity` (6 cases incl. stale / self / case-different ids) run in
node. Reports **not run in a browser**.

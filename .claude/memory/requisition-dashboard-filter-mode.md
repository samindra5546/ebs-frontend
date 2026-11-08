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
  review"). "Notified to me" sends `NotifyTo=<email>` (+ `IsApprover=true`), not
  `ApprovedBy`. Tile and Filters search never combine (a tile click clears the
  filters; a filter search with any value clears the tile).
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

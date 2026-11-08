# Requisition Dashboard: page-wide Maker / Approver mode (2026-11-08)

Files: `src/requisition/utils/dashboardMode.js` (new),
`hooks/useDashboardListParams.js`, `pages/RequisitionDashboard.jsx`,
`components/requisition-dashboard/DashboardQuickInfo.jsx` (+ `.module.css`),
`pages/common.module.css` (`.mode-bar`). Uncommitted when written. Went
through three designs the same day; this is the final one.

## Backend contract (GetAll, updated by backend 2026-11-08)
`GET /api/Requisition/GetAll` now declares `CreatedBy` (uuid) and
`IsApprover` (bool) beside `ApprovedBy`, `NotifyTo`, `Status`, `Priority`, ...
**`LoggedInId` / `LoggedInEmail` are never sent** (user: they complicate it).
An earlier same-day version mapped "created by" to `LoggedInId`; that is gone.

## Rules (user decisions)
- ONE mode, page-wide, toggle under the card header (not inside the Filters
  panel). Default Maker. Test ids `dashboard-mode-maker` / `-approver`.
- **Maker**: `CreatedBy=<me>` + `IsApprover=false`. Tiles: only "Raised by
  you". Filters offer **Approver** (`ApprovedBy`, everyone but me).
- **Approver**: `ApprovedBy=<me>` + `IsApprover=true`. Tiles: only "For your
  review". Filters offer **Requested By** (`CreatedBy`, everyone but me).
- The user's own side is never shown and never stored; `buildListParams()`
  adds it to every request. The stored filters hold only the visible fields.
- "Notified to me" tile sends `NotifyTo=<email>` (+ `IsApprover=true`), not
  `ApprovedBy` - it is about the user as a notifier.
- Tile and Filters search never combine: a tile click clears the filters; a
  filter search with any value clears the tile. (Before, a tile clicked while
  filters were kept did nothing visible.)
- Mode switch: tile -> All, page 1, the other-person filter dropped (it flips
  meaning), every other filter kept.
- Requisition Code is a typed, trimmed text input (the old dropdown listed only
  codes the user created; commented out with a dated note).
- No request until `userId` is known (it used to send `CreatedBy=undefined`).

## Everything survives navigation - it is all in the URL
`useDashboardListParams` keeps `mode` (omitted for Maker), tile `status`,
Filters values as `f.<key>`, `page`, `size`. View / Approval / Create-Edit get
that URL via `dashboardReturnState` and return to it (useReturnToDashboard);
browser Back works too (URL is `replace`d). The Filters panel re-opens by
itself when the URL carries filter values.
- Only `DASHBOARD_FILTER_KEYS` are read back, `f.` prefix keeps the panel's
  `status` apart from the tile's `status`.
- `status` / `priority` are turned back into numbers: the searchable dropdown
  matches with `===`, so "2" would show Priority empty while applied.
- No `mode` in the URL -> taken from the tile, so old `?status=pendingForMe`
  links open Approver. A tile from the other mode's group is dropped.
- One page counter for both tile and filter lists (the old separate
  `searchPage` was not kept in the URL).

## Traps
- CommonFilterFields calls hooks in a loop over `fields`: the field COUNT must
  not change between renders. One user field is swapped per mode (count
  constant) and the panel is remounted with `key={mode}`.
- CommonFilterFields "submits" its defaults once on mount
  (`getSearchFieldsValue(getValues())`). `getSearchValues` therefore clears the
  tile only when the search has a value, and never resets the page (the real
  submit does that via `setSearchPage`), or opening the panel / coming back
  would lose the tile or the page.

## Still to confirm with the backend
- `LoggedInId` must not be filled from the token when absent.
- `ApprovedBy=<me>` should match any requisition the user is an approver on, at
  any stage ("whatever I am involved in").

## Verified
eslint clean (one older `hasAddPermission` warning); esbuild bundle of the page
resolves every import; tile->mode mapping run in node (10 tiles, non-tiles and
`toString` / `__proto__` rejected). **Not run in a browser.**

# Landing page (`/`) - built 2026-10-27

Replaced the accounting dashboard as the app root. Every signed-in user lands
here after login and after every module / submodule switch (those already did
`navigate('/')`). No menu permission: `isActionValidForUser('/')` is always true.

## The accounting dashboard moved, it was not removed
`src/common/pages/Home/HomePage.jsx` (old) -> `src/accounting/pages/dashboard/AccountingDashboard.jsx`
(git mv, chatbot.module.css with it). Route `ACCOUNTING_DASHBOARD_PATH =
'accounting-dashboard'` in `AccountingRoutes`, so it now sits under
`AccountingAdminOutlet` (accounting query client) and is gated by its backend
menu entry (added in the DB by the user). Got an `AccPageTitle`
("Accounting / Dashboard") because every menu screen renders the control
panel. Other modules are expected to add their own `<module>-dashboard` routes
the same way.

## Files - `src/common/pages/Home/`
| File | Role |
|---|---|
| `HomePage.jsx` | page: welcome, Quick access, Recently visited, Need help |
| `useQuickAccess.js` | Quick access pins - server-side (2026-10-28), see below |
| `recentPagesStore.js` | Recently visited - localStorage (no API); was `landingPageStore.js` |
| `usePageDirectory.js` | route -> `{ route, menuId, label, moduleName }` from the user's menu permissions; `getPage(route)`, `getPageByMenuId(id)` |
| `useTrackRecentPage.js` | records visits; called from `MenuProvider` |
| `components/QuickAccess.jsx`, `QuickAccessPicker.jsx`, `RecentlyVisited.jsx`, `NeedHelp.jsx` | sections |

## Quick access - server-side since 2026-10-28
- **Read:** `quickAccessMenus` on `GET /api/User/GetUserInfobyToken`
  (auth service, `securityAPI`), items `{ id, menuId, frontendRoute,
  displayOrder }`, sorted by `displayOrder` on the client. All of the user's
  pins, NOT filtered by branch.
- **Write:** `POST /api/QuickAccess/QuickAccessAddRemove`, ONE pin per call.
  Body WITH the saved `id` = remove that pin; WITHOUT `id` = add. The DTO
  (`QuickAccessAddDto`) has `additionalProperties: false`, so `toRequestBody`
  sends exactly `id?, menuId, frontendRoute, displayOrder`. The response body
  is not used.
- New pin's `displayOrder` = max over ALL saved pins (hidden ones too) + 1.
- After every call (success or failure) `userRefetch()` reloads the user
  info, so the list is what the server holds. Meanwhile the expected list is
  shown at once (`isSaving`), and **Add and every remove button are disabled
  until the refetch lands** - a just-added pin has no `id` yet, and removing it
  would post a body without one, i.e. an ADD. Don't make them clickable
  during a save.
- Pins are matched to pages by `menuId` first (survives a route rename), then
  the saved `frontendRoute`. A pin this branch's role cannot open is hidden but
  **stays saved** (no more pruning) and does not count toward the 6 - the
  limit is per branch, as agreed with the backend.
- **Unconfirmed:** which field on GetRoleWiseMenuPermission rows is the menu
  id. `usePageDirectory` reads `menuId ?? id` (same fallback as the menu
  search's key). If the first real add posts a wrong `menuId`, fix it there.
- Old `usb.landing.quickAccess.<userId>` localStorage keys are simply ignored
  (never deployed; logout clears storage anyway).

### Drag to reorder (2026-10-28)
- **Save:** `PUT /api/QuickAccess/QuickAccessReorder`, ONE pin per call, body
  = the full saved pin (`id, menuId, frontendRoute, displayOrder`) with its new
  `displayOrder`. Not in dev swagger when built - shape taken from the user.
- A drop sends a call only for pins whose order changed, **one at a time in
  the new order**, stops at the first failure, then refetches once. The moved
  pins swap the order NUMBERS they already held (`toOrderSlots`), so pins
  hidden on this branch keep theirs.
- Orders are unique (an add always goes last), except after a reorder that
  failed midway - per-pin calls are not atomic, so two pins can share a number
  (verified: `qa-a1 qa-c1`). `toOrderSlots` forces the slots strictly
  increasing so the next reorder heals it; the display tolerates ties (stable
  sort). A one-call, whole-list reorder endpoint would remove this case.
- **Grip handle, not whole-tile drag** (`MdDragIndicator`, under the remove
  button, `@dnd-kit` like CommonTable's row reorder, PointerSensor distance 4
  + KeyboardSensor). The tile is a `Link`, and dnd-kit's pointer sensor only
  `stopPropagation`s the click after a drop - it does not `preventDefault`, so
  a whole-tile drag would let the browser follow the href. The handle also has
  `touch-action: none` so touch scrolling over tiles still works.
- `useSortable({ disabled: isSaving })` - no drag while a save is in flight.
- `CSS.Translate`, not `CSS.Transform`: rectSortingStrategy also scales.
- Tile tints follow POSITION (index), so a moved tile changes colour on drop.

## Recently visited storage (localStorage, no API)
- Key `usb.landing.recentPages.<userId>` - per user, because people share
  browsers. Limit 5.
- Stores MENU ROUTES only (`frontendRoute`), never labels. Names come from
  `authorizedMenus` on every render (`menuLabel`, exported from
  `OdooMenuSearch.jsx`, so a page is named the same as in the search), so
  renames show up and a page the user lost access to just drops out.
- Recent entries also store `menuName`, the navbar ROOT menu the page sat
  under. It must be captured at visit time: only the current submodule's menu
  tree is ever loaded, and the flat permission list has no folder nodes.

## Tracking lives in MenuProvider
`useTrackRecentPage(menuResponse?.data)` - MenuProvider is the one place with
the menu tree, and both shells (odoo + sidebar) mount it. Pass the QUERY's
array, not `menuData` (`|| []` is a new array each render). It re-runs when the
tree reloads: after a cross-module jump the first run sees the OLD module's
tree, and the root menu name is filled in once the new tree arrives.
`recordRecentPage` skips the write when nothing changed. Only routes with an
authorized menu entry are recorded, so `/`, `/user-profile` and unknown URLs
never are.

Right-hand label in Recently visited: root menu name, else the module name
(root-level pages and cross-module visits whose tree never loaded).

## Module names cost no request
`usePageDirectory` reads `['/api/Module/DropdownForUserWiseModules']` with
`refetchOnMount: false` - same key, same root query client as MenuProvider's
query, which the shell keeps mounted. Verified: one module request per full
page load, landing page or not.

## Picker keyboard (2026-10-28)
Same keys as the navbar menu search: ArrowDown/ArrowUp move a wrapping
highlight (focus stays in the search box, `aria-activedescendant`), Enter picks
the highlighted page or the only match, Escape closes. Hover uses
**`onMouseMove`, not `onMouseEnter`**: an arrow key scrolls the list under a
resting cursor, and Chrome fires `mouseenter` on whatever option slides under
it, dragging the highlight back (measured: 6 -> 4 instead of 7). The highlight
resets inside the search `onChange`, not in an effect, so it is never one
frame stale. `OdooMenuSearch.jsx` had the same hijack once its results
scrolled; switched to `onMouseMove` the same day (verified: 40 ArrowDowns over
31 scrolling results with a resting cursor, every step +1 with wrap).

## Need help
Static placeholder, deliberately plain text (no links/buttons) until there is
somewhere to send people.

## Verified (2026-10-27)
Real app on :3000, backend fully mocked (`page.route`, fake token): pin via
picker (search by page or module name, Enter on a single match), 6-pin limit
hides Add, unpin, order survives reload, recent order / dedupe / cap 5, root
menu name incl. cross-module, module-name fallback, `/accounting-dashboard`
with breadcrumb, app-grid module switch lands on `/`, stale pin hidden then
pruned, per-user keys, dark mode, 390 px (no x-scroll). `npm run build` green,
eslint clean. **Not run:** `npm run e2e` (shared dev backend).

## Verified (2026-10-28, Quick access API)
Real app on :3000 against a stateful mock of both endpoints (18/18): server
order by displayOrder, hidden pin skipped, old-route pin matched by menuId,
add body exact (no `id`, max+1 incl. hidden), POST + X-Branch-Id, one user-info
refetch per change, tiles update at once with Add/remove disabled mid-save,
remove body = the saved record, hidden pin untouched on the server, a 400
toasts the server message and reverts, reload shows server pins, no
quickAccess localStorage key, Recently visited still from localStorage.
**Not run against the real backend** (no login in the sandbox).

## Verified (2026-10-28, drag reorder)
Mock with a hidden pin between visible ones (20/20): mouse drag via handle ->
new order at once, drag disabled mid-save, drop does not navigate, PUTs
`[c->1, a->3, b->4]` with full bodies, hidden pin untouched; click on handle
sends nothing; keyboard Space/Arrow/Space reorders and keeps focus; Escape
cancels; tile link still navigates; a 400 on the 2nd PUT stops, toasts, shows
the server's partial state, and the next drag heals the duplicate; handle
always visible at 390px touch, no x-scroll.

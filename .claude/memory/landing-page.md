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
| `landingPageStore.js` | **INTERIM localStorage seam** - swap for the Quick access API here |
| `usePageDirectory.js` | route -> `{ route, label, moduleName }` from the user's menu permissions |
| `useTrackRecentPage.js` | records visits; called from `MenuProvider` |
| `components/QuickAccess.jsx`, `QuickAccessPicker.jsx`, `RecentlyVisited.jsx`, `NeedHelp.jsx` | sections |

## Storage (no API yet)
- Keys `usb.landing.quickAccess.<userId>` / `usb.landing.recentPages.<userId>`
  - per user, because people share browsers. Limits: 6 pins, 5 recent.
- Both store MENU ROUTES only (`frontendRoute`), never labels. Names come from
  `authorizedMenus` on every render (`menuLabel`, exported from
  `OdooMenuSearch.jsx`, so a page is named the same as in the search), so
  renames show up and a page the user lost access to just drops out.
- A pin the user can no longer open is hidden, and **pruned on the next
  add/remove** - otherwise it would hold one of the 6 slots invisibly. Cost:
  switching to a role without that page and then editing pins loses it.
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

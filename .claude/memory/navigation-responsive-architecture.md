# Navigation Responsive Architecture (Overlay Tray Model)

## Files
- `src/context/ThemeContext.jsx` — resize handler sets `data-sidebar-style`
- `src/common/components/NavigationPanels/index.jsx` — `toggle`/`isOverlayOpen` state, backdrop
- `src/common/components/NavigationPanels/NavHeader.jsx` — hamburger, logo cross-fade, `NavMenuToggle`
- `src/common/components/NavigationPanels/SideBar.jsx` — tray content, skeleton, mobile module switcher
- `src/common/components/NavigationPanels/Header.jsx` — module/submodule selects, branch currency, profile
- `src/context/MenuProvider.jsx` — `menuLoading` exposed alongside `moduleLoading`/`submoduleLoading`
- SCSS: `_nav-control.scss`, `_header-global.scss`, `_header-right.scss`, `_sidebar-global.scss`, `_sidebar-full.scss`, `_sidebar-mini-nav.scss`, `_sidebar-overlay.scss`, `_form-react-select.scss`

## Breakpoint model: 2 tiers, not 3

**< 1024px → `overlay`** (tablet + mobile unified). **≥ 1024px → `full`**.

`mini` mode (formerly 768–1024px icon rail) was **removed**. Reason: mini's hover-flyout submenus require `overflow: visible` on `.deznav`/`.deznav-scroll`, which makes internal scrolling impossible. With many modules, the last items always rendered under the pinned theme-toggle footer with no way to reach them. This is a structural CSS conflict, not a tuning issue — don't try to bring mini back without solving that first.

```js
// ThemeContext.jsx resize handler
if (window.innerWidth < 1024) body.setAttribute('data-sidebar-style', 'overlay');
else body.setAttribute('data-sidebar-style', 'full');
```

`index.jsx` resets to a clean closed state (`toggle=false`, no `.menu-toggle` class, scroll unlocked, `isOverlayOpen=false`) on every breakpoint change — avoids a stale open tray when resizing across the boundary.

## Overlay tray mechanics

- `NavMenuToggle(onAfterToggle)` in `NavHeader.jsx` toggles the `#main-wrapper` `.menu-toggle` class after a `200ms` delay (matches legacy timing), and **only when `window.innerWidth < 1024`** also locks/unlocks `document.body.style.overflow` and calls `onAfterToggle` (→ `setIsOverlayOpen` in `index.jsx`).
- Backdrop: `isOverlayOpen && <div onClick={closeOverlay} style={{position:'fixed', inset:0, zIndex:5, ...}} />` in `index.jsx`. `.deznav` is `z-index: 6`, so backdrop must stay `5` to sit under the tray but above content.
- Hamburger click: `if (window.innerWidth >= 1024) setToggle(!toggle)` — in overlay mode `toggle` must NOT flip, since it also drives the header search collapse-to-icon logic (irrelevant on mobile where search always sits full-width in the tray).
- `.deznav` gets `onWheel={(e) => e.stopPropagation()}` so scrolling the tray never bubbles into document/dashboard scroll (was the original "scrolling in the tray scrolls the whole page" bug).

## Mobile/tablet module & submodule switching

Header hides the module/submodule `ReactSelectInput`s below 768px (no room). Since users still need to switch modules on mobile/tablet, the same selects are duplicated **inside the sidebar tray** (`SideBar.jsx`, `d-md-none` wrapper) pulling `moduleData`/`submoduleData`/etc. straight from `useMenuContext()`, calling the same `navigate('/')` + setter pattern as the header.

**Gotcha:** `react-select`'s `menuPortalTarget={document.body}` gives the portal wrapper an inline `z-index: 1` — behind `.deznav` (`z-index: 6`). Any select opened from inside the sidebar needs the portal lifted:
```scss
// _form-react-select.scss
.select__menu-portal { z-index: 9999 !important; }
```

## Sidebar menu skeleton (loading state)

`MenuProvider.jsx` chains 3 queries (module → submodule → menu); only `moduleLoading`/`submoduleLoading` were exposed originally. Added `menuLoading` (destructure `isLoading` from the 3rd `useQuery`) to the context so `SideBar.jsx` can show a skeleton for the *whole* chain, not just the first two legs:
```js
const isMenuLoading = moduleLoading || submoduleLoading || menuLoading;
```
`SidebarMenuSkeleton` (in `SideBar.jsx`) renders 7 placeholder `<li>`s using `var(--sidebar-menu-icon)` as the base color (theme-adaptive, no hardcoded hex) — icon-only centered in collapsed/toggle mode, icon+text bar in expanded mode. Shown only while `isMenuLoading && !menuData?.length` — real items render instantly once data arrives, no flash.

## NavHeader logo: tiers + cross-fade transition

**Tiers:**
- `< 1024px` (overlay): **no logo** — nav-header only holds the hamburger, background transparent so the header bar shows through (`_nav-control.scss`, `custommq($max: 63.9375rem)`).
- `≥ 1024px` (full): `logo1` (wide) when expanded, `logo2` (small) when `toggle` collapses the sidebar.

**Hamburger position on overlay:** pulled to `left: 0.75rem` (was on the right, pushed past the now-empty 5rem nav-header) — one unified rule for the whole `< 1024px` range, not split by sub-breakpoint. `.header-content` padding-left set to `4.5rem` to clear the hamburger + leave a visible gap before the branch name.

**Cross-fade on toggle (not a hard swap):** logo element stays mounted at all times (`showLogo = width >= 1024`); `src` swap and opacity are decoupled so the fade actually animates:
```js
const LOGO_SWAP_DELAY_MS = 500; // 200ms NavMenuToggle delay + 300ms tray transition
// on toggle change:
setSwapping(true);              // opacity → 0 (0.25s fade out)
setTimeout(() => {
  setDisplayToggle(toggle);     // swap src WHILE invisible
  setSwapping(false);           // opacity → 1 (0.25s fade in)
}, LOGO_SWAP_DELAY_MS);
```
`isFirstRender` ref guards the initial mount — the logo shows immediately on first paint, the fade only runs on user-driven toggles. `LOGO_SWAP_DELAY_MS` must be re-tuned if the `NavMenuToggle` 200ms delay or the tray's `0.3s` transition duration changes (see next section) — it's `200ms + transition_ms`, not an independent constant.

## Transition timing — kept in sync across containers

All layout-shift transitions were desynced (`0.2s`/`0.4s`/`0.5s` mixed) causing visible jank between the tray resizing and menu icons repositioning. Unified to **`0.3s ease-in-out`** across:
- `.deznav` width (`_sidebar-global.scss`)
- `.content-body` margin-left (`_sidebar-global.scss`)
- `.nav-header` width (`_nav-control.scss`)
- `.header` padding-left (`_header-global.scss`)
- `.metismenu > li > a` padding/margin, and `.menu-toggle .metismenu > li` (`_sidebar-full.scss`, both were using the `transitionMedium`/`0.4s` mixin)

If you touch any of these, keep them at the same duration+easing or the icon-shift/tray-resize desync comes back.

## Sidebar/overlay hover & active colors — no hardcoded `$white`/`var(--primary)`

Both `_sidebar-overlay.scss` and `_sidebar-mini-nav.scss` (now mostly dormant since mini mode is unused, but not deleted) had hardcoded `color: $white` / `background: var(--primary)` for `:hover` and `.mm-active` states — invisible or inconsistent on light-sidebar themes. Fixed to use the same theme-aware variables as full mode:
```scss
&:hover > a, &.mm-active > a {
  color: var(--sidebar-menu-hover-text);
  background: var(--sidebar-menu-hover-bg); // mini only; overlay has no bg change
  i { color: var(--sidebar-menu-hover-text); }
}
```
Any *new* sidebar-style variant must follow this same rule — see also the CLAUDE.md "Collapsed/Mini Sidebar Hover Colors" note.

## Header responsive shrink (module/submodule selects)

`.menu-control` (wraps the module/submodule `ReactSelectInput`s) shrinks its `min-width` at each breakpoint instead of just overflowing (`_header-right.scss`):
```scss
.menu-control {
  min-width: 225px;
  @include respond('laptop')   { min-width: 180px; }  // ≤1400px
  @include respond('tab-land') { min-width: 145px; }  // ≤1199px
  @include respond('tab-port') { min-width: 120px; }  // ≤991px
}
```
Branch-currency box hides its "Branch Currency:" label below `xl` (`d-none d-xl-inline`) and switches padding/gap down at each tier. Notification bell + profile menu are always rendered (not hidden on mobile) — they were previously commented out/conditionally hidden; `NotificationToggle`'s own query has `enabled: false` so it doesn't fire network calls until opened.

**Branch currency dark-mode color:** was `text-primary` (low contrast in dark mode). Now a dedicated `.branch-currency-code` class: `var(--primary)` in light, `$white` in dark (`_header-right.scss`) — matches `.dashboard_bar` (branch name) which is already `$white` in dark mode.

## Collapsed full sidebar (≥1024px) — scrollable rail + pinned footer

The desktop `full` sidebar collapses to a 6.5rem icon rail via the `.menu-toggle` class (`_sidebar-full.scss`). Original template forced `.deznav { position: absolute }` + `.deznav-scroll { overflow: visible !important }` (for hover flyouts), which meant it scrolled with the page and overflowing icons rendered under the pinned theme-toggle. Fixes:
- Collapsed `.deznav` → `position: fixed` (stays pinned to viewport).
- Removed the `overflow: visible !important` override so the rail scrolls via PerfectScrollbar like the expanded sidebar; theme-toggle stays a pinned flex footer.
- `.deznav-scroll` got `overscroll-behavior: contain` (base rule) so wheel scroll never chains to the dashboard.
- Theme-toggle div (`SideBar.jsx`): `flexShrink: 0` + opaque `var(--sidebar-bg)` + `zIndex: 1` so it's an independent footer that never shrinks or shows scrolled content through it.

## Collapsed-rail submenu flyout (`SideBarMenuItem.jsx`, `.mm-collapsed-flyout`)

Making the rail scroll (`overflow: hidden`) clips the hover-flyout submenus — the classic flyout-vs-scroll conflict. Solution (user chose "popup" over "click-to-expand"):
- Flyout is a `position: fixed` `<ul>` — **fixed escapes an ancestor's `overflow: hidden` clip** (works because no ancestor has `transform`/`filter`; the sidebar itself is already `position: fixed`). NOT a real `document.body` portal — keeping it a DOM child of the `<li>` means the `.metismenu` styles still apply.
- Only for root items with children **when `isCollapsed`** (`toggle` true = desktop collapsed). Passed as `isCollapsed={toggle}` from `SideBar.jsx`.
- **Positioning (JS, on hover):** `getBoundingClientRect()` of the `<li>`; flips up/down based on `spaceBelow` vs `spaceAbove` (space above = `rect.bottom - headerBottom - MARGIN`, `headerBottom = 5 * rootFontPx`, so it never covers the fixed header). `maxHeight` capped to the chosen side; popup scrolls internally if taller.
- **CRITICAL — set BOTH `top` and `bottom` (one `auto`):** the inherited collapsed `& > ul { top: 0 }` rule, combined with only setting `bottom` inline, gave the fixed element both `top: 0` AND `bottom` → the browser **stretches** height to span that range → tall empty popup + overlaps the hamburger. Always set the unused side to `auto`.
- **Hover intent:** `onMouseLeave` schedules close after 150ms; `onMouseEnter` on the popup cancels it. Popup sits flush at `rect.right` so the cursor crosses seamlessly.
- **Wheel scroll inside popup:** the flyout is a DOM descendant of the PerfectScrollbar container, whose **native** wheel listener hijacks the wheel and scrolls the rail instead. A React `onWheel` can't stop it (PS's native listener fires during native bubbling, before React's delegated events). Fix: a **native** `wheel` listener on the flyout (`flyoutRef` + `useEffect`, `{ passive: true }`) calling `e.stopPropagation()` — PS never sees it, default scroll on the flyout still runs.
- `.mm-collapsed-flyout` CSS (`_sidebar-full.scss`) uses `overflow-x: hidden !important; overflow-y: auto !important` to beat the inherited `&:hover > ul { overflow: visible }`.

## Login page responsive fixes (`_login.scss`) — see also [[css-layout-viewport-gotchas]]
Three separate root causes on the login split-screen:
1. **X-scroll on tablet:** `.login-panel` is a flex col; flex items default `min-width: auto` and won't shrink below content (OTP button is fixed `200px`). Fixed with `min-width: 0` + `overflow-x: hidden` on the panel.
2. **Phantom Y-scroll:** a wrapper `overflow-x: hidden` got promoted to `overflow-y: auto` by the spec → switched to `overflow-x: clip`.
3. **Real Y-scroll:** `.login-form` had `flex-grow: 1` AND `min-height: 600px`; the 600px floor overflowed `100vh` on laptop-height screens → changed to `min-height: 0` (flex-grow already fills).

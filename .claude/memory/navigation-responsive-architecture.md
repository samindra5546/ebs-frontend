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

## 3+ level menus: root-ancestor resolution in `MenuProvider.jsx` (fixed 2026-07-23)

`SideBarMenuItem.jsx` was always genuinely depth-unbounded (recurses through `menu.children` with no cap), and `Menus.jsx`/`MenuActionModal.jsx` (the admin menu-builder) never enforced a 2-level limit either — any node saved with `isLeaf: false` can have children added under it indefinitely. But **landing directly on a 3rd-level-or-deeper route (bookmark, refresh, deep link) silently failed to expand/select the correct top-level sidebar branch**, falling back to `menuData[0]` instead. Root cause and fix:

- `MenuProvider.jsx`'s effect that sets `selectedRootMenuId` used to derive the target purely from `authorizedMenu.parentId` (the current route's own flat permission-list entry, from `/api/RoleWiseMenu/GetRoleWiseMenuPermission`) and match that id directly against the **top-level** `menuData` array.
- That's only ever correct for a 2-level tree, where a child's `parentId` **is** the root's id. For a 3rd-level item (e.g. `Root > Configuration > Test Menu > Test Route`), `parentId` names the *immediate* parent ("Test Menu"), which is a non-root branch — never a top-level `menuData` entry — so the match always failed.
- Confirmed by inspecting a real `GetRoleWiseMenuPermission` payload (`security/pages/Menu/Sample.json`): "Test Route" has `parentId` pointing at "Test Menu", but **"Test Menu" itself has no entry anywhere in that flat list** — the permission list only enumerates actionable leaf routes with real `componentCodes`, not organizational/folder nodes. So even a "walk parentId one more hop" fix wouldn't work — there's nothing in that flat list to look up next for a folder node.
- **Fix**: stopped depending on the flat permission list for this lookup entirely. Instead, search the *actual* `menuData` tree (the fully-nested `/api/Menu/GetUserWiseMenu` response, which SideBar already renders from) for whichever top-level branch recursively contains a node whose `frontendRoute` matches the current path — `findRootIdForRoute`/`containsRoute`, both plain recursive functions with no depth cap. This works at any nesting depth, because it walks the real tree instead of relying on a single stored `parentId`.
- `authorizedMenu.moduleId`/`.submoduleId` (used for the module/submodule dropdowns) were **not** affected by this bug and needed no change — those are direct properties on the leaf's own flat entry, correct regardless of nesting depth, unlike root-menu selection which is inherently about tree ancestry.

## Sidebar menu row redesign — icon/expand-icon/depth-indent (2026-07-27)

Backend started returning real 3+ level trees (`Sample.json`: `Configuration > Test Menu > Test Route`, `TestBaseParent > TestParent1 > TestParen2 > TestChild1`). Before this pass, only **root** items got a real icon + arrow; nested items got a tiny CSS-only dash bullet (`ul a:before`, a `0.375rem`-wide box) and no expand/collapse indicator at all. Redesigned so every depth renders the same `[icon][name][expand icon]` row.

### Markup (`SideBarMenuItem.jsx`)
```jsx
<i className="material-icons menu-item-icon [menu-item-icon--leaf]">
  {isRootMenu || hasChildMenus ? menu?.icon || 'token' : 'fiber_manual_record'}
</i>
<span className="menu-item-label [nav-text]">{menu?.name}</span>
{hasChildMenus && !isCollapsed && (
  <span className="menu-expand-icon">
    {isExpanded
      ? <MdArrowDropDown className="menu-expand-svg" size="1.25em" />
      : <MdArrowRight className="menu-expand-svg" size="1.25em" />}
  </span>
)}
```
- Non-leaf items (root **or** nested) get the same icon a root/parent would (`menu?.icon || 'token'`); a leaf gets a small `fiber_manual_record` dot via `.menu-item-icon--leaf` — same reserved icon-column width either way so a leaf's text still lines up with a parent's.
- `nav-text` is kept **only** on the root label (still needed for `.menu-toggle .deznav .nav-text {display:none}` in the collapsed icon rail) — don't add it to nested labels, the collapsed-rail flyout renders nested items too and needs their text always visible.

### Real icons, not CSS pseudo-elements — two prior approaches failed
The expand/collapse chevron went through three iterations before landing on real `react-icons/md` components:
1. **Rotated border-triangle** (`.has-arrow:after`, `border-top`/`border-left` solid + `rotate(-225deg)`) — a border-hack chevron's visual tip sits at a *corner* of its invisible box, not the box's center, so `top: 50%; transform: translateY(-50%)` (or any single fudge-factor like the old `top: 44%`) can only ever look centered for one specific border-width — broke the moment border-width was unified across depths.
2. **Material Icons ligature glyph via `content: 'chevron_right'` / `content: 'expand_more'`** on the pseudo-element — centers fine (a glyph's box *is* symmetric), but the user reported a real rendering bug for one of the two states (root, expanded) — not reliable enough to keep chasing.
3. **`MdArrowDropDown`/`MdArrowRight` from `react-icons/md`**, rendered as real JSX inside the `<a>` (`.menu-expand-icon` wrapper, `.menu-expand-svg` on the icon itself) — this is what stuck. `.has-arrow:after` is left as `content: none` (a no-op) rather than deleted, since `_sidebar-full.scss`'s collapsed-rail override and a few dead template variants still reference the selector.

### The "solid white square" bug — CSS always beats an SVG presentation attribute
Once on real `<svg>` icons, the root-level expand arrow rendered as a solid filled square instead of a chevron. Root cause: a **pre-existing, unrelated** rule —
```scss
// _sidebar-global.scss, root `& > a` context
svg { path { fill: var(--sidebar-menu-icon); } }
```
— (originally meant for some other root-level decorative SVG) matches **any** `<path>` inside **any** `<svg>` inside a root `<a>`, with no way to distinguish "which path." `MdArrowDropDown`'s actual markup is:
```html
<svg fill="currentColor" ...>
  <path fill="none" d="M0 0h24v24H0z"/>   <!-- invisible 24x24 hit-box -->
  <path d="M7 10l5 5 5-5z"/>              <!-- the visible triangle -->
</svg>
```
A CSS stylesheet rule **always** overrides an SVG presentation attribute (`fill="none"`) regardless of specificity — so the invisible hit-box path was forced to a solid color too, and being the full 24×24 box, it visually dominated/obscured the triangle → a solid square. **This exact same rule exists in two places** — the base state (line ~484) and again inside `&.mm-active` (line ~538, `svg { path { fill: $white; } }`) — both needed the fix, and only fixing the first one left the bug alive whenever the item was expanded (`.mm-active`).

**Fix**: gave the icon a distinguishing class (`className="menu-expand-svg"` on the `MdArrowDropDown`/`MdArrowRight` element) and excluded it at the source in both places: `svg:not(.menu-expand-svg) { path { fill: ...; } }`. Don't try to fight this via specificity on a corrective override — the offending selectors have more type-selector weight than a bare `.menu-expand-icon svg path` override would, so exclusion-at-source is the reliable fix, not a competing rule.

### Layout: flex row at every depth, not absolute-positioned overlays
Nested `ul a` used to be a plain block with a fixed `padding-left: 3.5rem` gutter and an absolutely-positioned icon overlaid inside it (`.submenu-icon`, since removed). This meant a long menu name's text could run under/overlap the icon instead of wrapping. Converted nested `ul a` to `display: flex; align-items: center;` (matching root, which was already flex via `_sidebar-full.scss`) — same as root, so:
- `.menu-item-icon` — `flex-shrink: 0`, fixed `width: 1.375rem` (so a leaf's dot and a parent's icon reserve the same column width).
- `.menu-item-label` — `flex: 0 1 auto; min-width: 0; white-space: normal;` (shrinks/wraps instead of overlapping; **not** `flex: 1 1 auto` — that grows to fill unused row width, which visually reads as the chevron being pushed uselessly far from the text — see next point).
- `.menu-expand-icon` — `flex-shrink: 0; margin-left: 0.5rem;` (sits right after the label). First attempt used `margin-left: auto` (docks to the row's far-right edge, matching the arrow's original absolute-positioned location) — user explicitly preferred the chevron hugging the text instead, once nested rows started rendering it as a real, visible element (previously nested rows had no arrow at all, so the empty middle space wasn't as noticeable).

### Per-depth indentation — and the Bootstrap `.p-0` trap
Nested items all indented to the *same* x-position regardless of depth (`Test Route`, nested under `Test Menu`, lined up flush with `Branch`, a sibling of `Test Menu`) — no visual way to tell how deep something was nested. Fix: moved the indent from the `<a>` (a flat value, same at every depth since the selector matches any-depth `ul a` identically) to the `<ul>` itself:
```scss
// _sidebar-global.scss
ul {
  padding: 0.5rem 0 0.5rem 1rem;   // <ul>'s own left padding
  a { padding-left: 0.5rem; ... }  // small fixed breathing room only, not depth-dependent
}
```
Since each nested `<ul>` is a DOM descendant of the previous level's `<li>`, this `1rem` **stacks per level** (1rem → 2rem → 3rem …) purely via normal box-model containment — no depth-counting JS needed.

**This silently did nothing at first** — `SideBarMenuItem.jsx`'s `<Collapse className="p-0" in={isExpanded} ...><ul>...</ul></Collapse>` clones its className onto the rendered `<ul>`, producing `class="p-0 collapse show"`. Bootstrap's `.p-0` utility is `padding: 0 !important` — this unconditionally erased the `<ul>`'s own padding-left **regardless of selector specificity** (verified via `getComputedStyle`: `padding-left` was a flat `0px` at every depth with `p-0` present, a real non-zero value once removed). **Fix: drop `className="p-0"` from the `<Collapse>` call** — the `ul` rule above now supplies the full padding shorthand itself, so nothing needs `p-0` to reset default browser list padding anymore. Any *other* Bootstrap spacing utility (`.p-0`, `.m-0`, `.px-*`, etc.) merged onto an element via a component's `className` prop carries the same `!important` risk — check for it before concluding a padding/margin CSS change "should have worked."

### Verification method — real screenshots, not just reasoning
After several rounds of CSS-reasoning-only fixes that didn't visually hold up (confirmed wrong by the user each time), switched to actually rendering and screenshotting the component — see [[playwright-visual-debug-setup]] for the reusable no-sudo/no-existing-Playwright setup used to do this in this sandbox. This is what caught both the `.mm-active`-scoped duplicate of the svg/path bug and the `.p-0` override — neither was findable by reading the SCSS alone with confidence.

## Login page responsive fixes (`_login.scss`) — see also [[css-layout-viewport-gotchas]]
Three separate root causes on the login split-screen:
1. **X-scroll on tablet:** `.login-panel` is a flex col; flex items default `min-width: auto` and won't shrink below content (OTP button is fixed `200px`). Fixed with `min-width: 0` + `overflow-x: hidden` on the panel.
2. **Phantom Y-scroll:** a wrapper `overflow-x: hidden` got promoted to `overflow-y: auto` by the spec → switched to `overflow-x: clip`.
3. **Real Y-scroll:** `.login-form` had `flex-grow: 1` AND `min-height: 600px`; the 600px floor overflowed `100vh` on laptop-height screens → changed to `min-height: 0` (flex-grow already fills).

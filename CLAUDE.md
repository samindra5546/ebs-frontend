# CLAUDE.md - USB Accounting Frontend

## Project Overview
React 19 + Vite 5 accounting application with multi-module navigation, branch management, and themed UI.

## Quick Reference

### Tech Stack
Installed versions, verified 2026-10-13 (`node -p "require('<pkg>/package.json').version"`):
- React 19.2 (`react`/`react-dom` 19.2.7), Vite 5.4, React Router 6.30
- TanStack React Query v4 (4.44) + React Context for state — **no Redux** (not a dependency, no imports)
- React Bootstrap 2.10 + RSuite 5.83 for UI
- SCSS (SMACSS architecture in `src/scss/`)
- PerfectScrollbar for custom scrollbars
- React Hook Form 7.80 + Yup 1.7 for forms
- Playwright 1.63 for end-to-end tests (`e2e/`)

**React 19 removed `ReactDOM.findDOMNode`** (and other legacy APIs). Any library still calling it throws at runtime, while `vite build` stays green. Known case: `react-to-print` 2.x — removed from the project 2026-10-13 together with its only callers (the unused admin-panel B2C Tour / Visa history pages); cheque printing uses its own iframe helper instead. Before adding a React-adjacent library, check its `peerDependencies` include React 19. See [cheque-printing.md](.claude/memory/cheque-printing.md).

### Dev Commands
```bash
npm run dev       # Start dev server (port 3000)
npm run build     # Production build (output: /build)
npm run lint      # ESLint
npm run format    # Prettier
npm run e2e       # Playwright end-to-end suite (e2e/) - see README "End-to-end tests"
```

### Project Structure
```
src/
├── accounting/        # Accounting module (BranchProvider context here)
├── adminPanel/        # Admin panel module
├── common/            # Shared components (NavigationPanels, etc.)
├── context/           # Global context providers (MenuProvider)
├── scss/              # Global SCSS styles
│   ├── abstracts/     # Variables, mixins
│   ├── base/          # Reset, fonts, colors
│   ├── layout/        # Header, sidebar, theme, typography
│   └── components/    # Component-scoped styles
└── shared/            # Shared utilities
```

### Import Convention — module aliases + grouped, ordered import block (STANDING RULE)

**Whenever you open any file for any reason** (bug fix, feature, refactor, lint pass), if its import block is not already alias-based and grouped, **convert and reorder it as part of that same edit**. This is a standing habit, not something to ask permission for each time — it stays in force until the user explicitly says to remove it. Don't launch a dedicated project-wide sweep for it either; it happens per file as files are touched, which keeps each diff small and reviewable.

Reference implementation: [VoucherTypeParticularMapCreate.jsx](src/accounting/pages/ota-integration/VoucherTypeParticularMapCreate.jsx). Also converted: [CurrencySetup.jsx](src/accounting/pages/centralconfiguration/CurrencySetup.jsx), [BranchSetup.jsx](src/accounting/pages/centralconfiguration/BranchSetup.jsx), [CommonTooltip.jsx](src/accounting/components/common/CommonTooltip.jsx).

**Declared aliases** — identical in `jsconfig.json` (editor/IntelliSense) and `vite.config.mjs` (build). **Both must be updated together** if an alias is ever added, or the editor and the bundler disagree:

| Alias | Resolves to |
|---|---|
| `@accounting/*` | `src/accounting/*` |
| `@assetManagement/*` | `src/assetManagement/*` |
| `@purchaseInventory/*` | `src/purchaseInventory/*` |
| `@requisition/*` | `src/requisition/*` |
| `@images/*` | `src/images/*` |
| `@/*` | `src/*` (catch-all — `@/common`, `@/context`, `@/constants`, `@/flight`, `@/utilities`, `@/security`, …) |

`@` is listed **last** in `vite.config.mjs`'s alias object on purpose — Vite matches prefixes in declaration order, so a bare `@` above `@accounting` would swallow every module alias. Keep it last.

**Group order** — one blank line between groups, each with its exact comment header. Omit a group entirely when it has no imports (never leave a bare header):

```js
// --- third-party packages ---
import React, { useState, useEffect } from 'react';
import { Button, Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdDelete } from 'react-icons/md';

// --- @accounting module ---        <- named after the CURRENT file's own module
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- other modules ---             <- @/… , other @module aliases, and CSS side-effect imports
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import '@/index.css';

// --- local ---                     <- only if the file has short relative imports
import FormActions from './components/FormActions';
import { singleTransaction } from '../Helpers365/initialConfiguration';
```

Rules within the block:
1. **The own-module group is named after the file's own alias** — an `src/assetManagement/**` file gets `// --- @assetManagement module ---`, a requisition file `// --- @requisition module ---`, etc. A file living under `src/common`, `src/context` or another non-aliased area has **no** own-module group; those imports all fall under `other modules` (as `CommonTooltip.jsx` shows).
2. **Sort alphabetically by import path within each group.** The third-party group leads with `react` first, then the rest alphabetically, matching the reference files.
3. **Cross-module imports go in `other modules`, not the own-module group** — e.g. an `@assetManagement` file importing `@accounting/components/common/CommonTable` lists it under `other modules`. (Those cross-module accounting lookups are deliberate and sanctioned in the asset module — see [asset-management-guide.md](.claude/memory/asset-management-guide.md).)
4. **Short relative paths stay relative** (user decision, 2026-09-14). An alias is for crossing a module/root boundary, not for a file's own neighbours: `./Foo`, `./components/Bar` and `../Helpers365/x` are left alone under a `// --- local ---` group. Convert only the paths that climb out to `src/` (`../../../utils/foo` → `@accounting/utils/foo`).
5. **CSS / side-effect imports are not a separate group** — they sit at the end of `other modules` (`import '@/index.css'`). A `*.module.css` imported from the same folder belongs in `local`. Keep style imports last within their group, since CSS order is load-bearing.

**Former outlier — the requisition files used an older, different grouping** (`// External` / `// Shared / accounting` / `// Requisition-internal`, own-module group LAST). All of them are normalized now: RequisitionView.jsx, RequisitionApproval.jsx, RequisitionCreation.jsx and RequisitionCreateOrUpdate.jsx on 2026-11-03, [RequisitionFilter.jsx](src/requisition/RequisitionFilter/RequisitionFilter.jsx) and RequisitionReports.jsx (which used plain relative paths) on 2026-11-08. If another file with those headers turns up, normalize it when you touch it for other reasons; don't sweep. These files are also where the import hazard below actually bit.

**Hazard — run `npm run lint` after reordering any import block.** This has bitten the repo before (2026-09-10, cherry-picking onto `RequisitionView.jsx`): rewriting the block wholesale silently deleted `import styles from './itemDescription.module.css'`, and **`vite build` still passed** — Vite/Rollup does no undefined-variable checking in JSX, so it would have been a runtime `ReferenceError` on render. ESLint's `no-undef` was the only thing that caught it (same failure class as the `transactionReportDetailsData` bug in `.claude/memory/voucher-report-display-fixes.md`). A green build is **not** sufficient verification for an import-block change.

### E2E test IDs (`data-testid`) — Playwright suite in `e2e/`
The shared components carry `data-testid` hooks the suite drives (full reference + traps: README § End-to-end tests). When touching or adding UI:
- **Instrument the shared component, not the page**, and derive the ID from a prop it already has — RHF `name` (`field-<name>`), column key, action `componentCode` via `actionTestKey()` in `src/utilities/testIds.js`. **Never from display text** (labels get renamed; "S / C / E" -> "Sub Ledger" would have broken every text locator).
- A new `testId` prop must be **destructured**, never left in a `...rest` spread — several shared components forward `rest` into react-select, which rejects unknown DOM props.
- Keep IDs identical across equivalent screens: batch and single voucher deliberately share `voucher-row`, `voucher-row-add`, `voucher-submit`, etc.
- Per-environment GUIDs (dimension field names, menu/module ids) must not be the only key a spec relies on.
- Run `npm run e2e` after changing a shared component's markup; the suite is the thing that notices a removed/renamed hook.

### Navigation Components (`src/common/components/NavigationPanels/`)
- `index.jsx` — Main wrapper (MenuProvider + BranchProvider)
- `NavHeader.jsx` — Logo + hamburger toggle (adds `menu-toggle` class to `#main-wrapper`)
- `SideBar.jsx` — Sidebar with search, PerfectScrollbar, flex layout
- `SideBarMenuItem.jsx` — Recursive menu with `<Collapse>` expand/collapse
- `Header.jsx` — Top bar with module dropdowns, branch info, profile

### Sidebar Width Sync (all must match)
| Element | File | Default | Laptop |
|---|---|---|---|
| `.deznav` | `_sidebar-global.scss` | `19.75rem` | `18rem` |
| `.nav-header` | `_nav-control.scss` | `19.75rem` | `18rem` |
| `.header` pad-left | `_header-global.scss` | `19.563rem` | `18rem` |
| `.content-body` margin | `_sidebar-global.scss` | `19.563rem` | `18rem` |

### Theme System (`src/context/themeMap.js`)
- `ACTIVE_THEME` constant selects the active theme (e.g. `'default'`, `'oceanBlue'`)
- `themeMap` object defines themes, each with `light` and `dark` color variants
- `applyTheme(themeId, mode)` sets all CSS custom properties on `<html>` at runtime
- `ThemeContext.jsx` calls `applyTheme()` on init and on light/dark toggle
- To add a new theme: copy an existing entry in `themeMap`, change colors, set `ACTIVE_THEME`
- SCSS `:root` values in `_bs-custom.scss` / `_theme-bg.scss` are compile-time defaults; inline styles from `applyTheme()` override them

### Key CSS Variables
- `--primary`, `--secondary`, `--success`, `--info`, `--warning`, `--danger` — Semantic colors (set by themeMap)
- `--sidebar-bg` — Sidebar background (themed)
- `--nav-headbg` — Nav header background
- `--headerbg` — Header background
- `--rgba-primary-1..9`, `--rgba-secondary-1..9` — Opacity variants (generated by themeMap)
- `--primary-hover`, `--primary-dark`, `--secondary-hover`, `--secondary-dark` — Derived shades (generated by themeMap)
- `--success-hover`, `--info-hover`, `--warning-hover`, `--danger-hover` — Derived hover shades (generated by themeMap)
- `--sidebar-menu-hover-bg` — Menu item hover/active background
- `--sidebar-menu-hover-text` — Menu item hover/active icon+text color (replaces hardcoded `$white` — must use this, not `$white`, in collapsed/mini sidebar SCSS hover rules)
- `--sidebar-menu-text` — Normal (non-hover) menu text color; do **not** use as a border color — it is too low-contrast on light sidebar backgrounds
- `--sidebar-menu-icon` — Normal menu icon color
- `--sidebar-search-icon` — Sidebar search icon color; use this in collapsed-mode search icon (not hardcoded `rgba(255,255,255,0.85)`)
- `--sidebar-popup-border` — Border for collapsed/mini sidebar flyout popups and the search popout; contrast-tuned per theme variant so it is visible on both light and dark sidebar backgrounds
- `--table-body-text` — Table cell text color (themed per light/dark variant)
- `--table-highlight-bg` — Search/filter highlight background
- `--table-row-muted-bg` — Muted row distinction background (replaces Bootstrap `bg-light` in tables)
- `--card-bg` — Card/table container background (use for sticky columns, overlays needing opaque bg)
- `--body-bg` — Page/main-container background, deliberately distinct from `--card-bg` so cards/tiles visually pop (e.g. light `#f3f3f3` page vs `#ffffff` cards). Do **not** reuse `--rgba-primary-1` for this — it used to double as the page background and silently lost contrast when `--primary` became a light color; `--body-bg` is dedicated and independent of the accent color.
- `--on-primary` — Auto-derived readable text/icon color for anything with a **solid** `--primary` background (buttons, badges, active table headers). Computed in `themeMap.js`'s `generateDerivedColors()` from `--primary`'s HSL lightness (>60% → dark `#212529`, else white) and mirrored at compile time in `_bs-custom.scss` (`if(lightness($primary) > 60%, ...)`) for Bootstrap-native utility classes. Recomputes automatically if `--primary` changes again — do not hardcode `$white`/`#fff` next to `background: var(--primary)` in new SCSS.
- `--on-secondary` — Same idea for a **solid** `--secondary` background (e.g. the release-group count chip). Unlike `--on-primary` it has **no compile-time twin** in `_bs-custom.scss`, so it is free to use the better rule: `getBestContrastTextColor()` picks whichever of `#ffffff`/`#212529` actually wins the WCAG contrast ratio, rather than thresholding HSL lightness. The two disagree on mid-tones — the dark theme's `--secondary` (`#828690`) reads as "dark" to the lightness check and would get white text at 3.64:1, where `#212529` gives 4.23:1. Note `--secondary` is a dark navy in light (`#053148`, 13.64:1 on white) and a mid grey in dark, so **never hardcode `#fff` next to `background: var(--secondary)`**.
- `--breadcrumb-active-text` — Color for the active/motherMenu breadcrumb crumb **and** the `/` separators, on the `.page-titles` bar (`_ui-breadcrumb.scss`). Set **per variant** in themeMap (not derived): the secondary navy in light, `#ffffff` in dark. Replaced `var(--primary)`, which scored **1.73:1** on the white bar after the rebrand — the crumb was effectively invisible in light mode. Do **not** use `--on-secondary` here: that token is for text on a *solid* `--secondary` fill, and this crumb sits on the page-titles/card background.
- `--focus-highlight` — Input focus border/glow color (`#F3438F`); used by `.form-control` and `.form-select` on `:focus`

### Git Workflow
- Working branch: `samindra`
- Main branch: `master`

### WSL + Windows Memory Sync
Claude Code hashes the project path into the memory directory name, so Windows VS Code and WSL VS Code write to **different** directories by default. Fix with a one-time symlink in WSL so both share the same memory.

**Environment:**
- WSL distro is stored on **D drive** (moved from C drive); WSL project path: `/home/tn-99341/work/usb-accounting-frontend`
- Windows project path: `D:\usb-accounting-frontend`

**Paths:**
- Windows memory: `C:\Users\User\.claude\projects\d--usb-accounting-frontend\memory\`
- WSL memory dir:  `/home/tn-99341/.claude/projects/-home-tn-99341-work-usb-accounting-frontend/`
- Windows memory (WSL-accessible): `/mnt/c/Users/User/.claude/projects/d--usb-accounting-frontend/memory/`

**One-time setup (run in WSL terminal):**
```bash
# 1. Back up any existing WSL memory (skip if directory is empty/new)
mv /home/tn-99341/.claude/projects/-home-tn-99341-work-usb-accounting-frontend/memory \
   /home/tn-99341/.claude/projects/-home-tn-99341-work-usb-accounting-frontend/memory.bak 2>/dev/null

# 2. Create symlink pointing to the Windows memory directory
ln -s /mnt/c/Users/User/.claude/projects/d--usb-accounting-frontend/memory \
      /home/tn-99341/.claude/projects/-home-tn-99341-work-usb-accounting-frontend/memory

# 3. Verify the link
ls -la /home/tn-99341/.claude/projects/-home-tn-99341-work-usb-accounting-frontend/
```

**Verify it's working:**
```bash
ls /home/tn-99341/.claude/projects/-home-tn-99341-work-usb-accounting-frontend/memory/
# Should list: MEMORY.md, user-profile.md, theme-system.md, etc.
```

If the symlink breaks (e.g. after a WSL reset), re-run step 2 above.

### Root Font Size (`src/scss/base/_reset.scss`)
All layout spacing uses `rem`, so the root font size controls the density of the entire UI:
```scss
:root {
  font-size: 14px;          /* > 1600px screens (1080p/4K at 100% zoom) */
}
@include custommq($max: 100rem) {
  :root {
    font-size: 13px;        /* ≤ 1600px screens (laptops) */
  }
}
```
- The original template only set `14px` for ≤ 1600px, leaving 16px (browser default) on wider screens — making the UI appear too spacious at 100% zoom on 1080p+
- To make UI denser: lower the `14px` value (e.g. `13px`); to make it larger: raise it
- Do **not** wrap the outer rule in a media query — it must apply globally as the fallback

### Responsive Sidebar Collapse — 2-tier model (see `.claude/memory/navigation-responsive-architecture.md`)
Breakpoint is **1024px**, two tiers only — `mini` mode was removed (its hover-flyout `overflow: visible` requirement made internal scrolling impossible, so overflowing menu items always went unreachable under the pinned theme toggle):
- **< 1024px** (`overlay` — tablet + mobile, unified): sidebar hidden by default, hamburger opens a fixed, scrollable, backdrop-covered tray. Module/submodule switcher moves into the tray (header selects are hidden). No logo in the nav-header.
- **≥ 1024px** (`full`): sidebar always visible; `toggle` expands/collapses width, driving a logo swap (`logo1` full ↔ `logo2` small).

### Collapsed/Mini Sidebar Hover Colors
The SCSS for collapsed (`_sidebar-full.scss`) and mini (`_sidebar-mini-nav.scss`) sidebars hardcoded `color: $white` for hover/active icon states. This is invisible in light mode when the sidebar background is light. **Always use `var(--sidebar-menu-hover-text)`** for icon and text color in these hover/active rules — it is correctly valued per theme (`#ffffff` on dark sidebars, primary color on light sidebars).

### Collapsed/Mini Sidebar Flyout Popup
The flyout `ul` that appears on hover in collapsed/mini mode:
- Background: `var(--sidebar-bg)` — use this, **not** `background: #fff` (hardcoded white breaks dark themes)
- Border: `var(--sidebar-popup-border)` — use this, **not** `var(--sidebar-menu-text)` (text color has poor contrast as a border on light backgrounds) and **not** `var(--rgba-primary-2)` (overridden in themeMap by `--sidebar-popup-border` for each variant)
- Applies to: `_sidebar-full.scss` (`.menu-toggle` block), `_sidebar-mini-nav.scss` (`&:hover > ul`), and the `SideBar.jsx` search popout div

### Sidebar Default Menu Selection (Dashboard)
The sidebar's "Dashboard" entry (`SideBar.jsx`) is a **static, hardcoded** item (`id: 0`), not part of the API-driven `menuData` tree — it needs `frontendRoute: ''` explicitly set, or `SideBarMenuItem`'s own path-matching (`activeMenuPath === menu.frontendRoute`, where `activeMenuPath` resolves to `''` at root `/`) can never mark it active.

`MenuProvider.jsx`'s menu-selection effect must check `pathname === '/'` **before** attempting the stored/authorized-menu lookup, not after falling through a `foundMenu` check. A stored `localStorage` value from a previous session will satisfy `foundMenu` and short-circuit past a root-path special-case placed later in the same branch — the dashboard-root check has to be the first thing the effect does, unconditionally clearing `selectedRootMenuId` so no dynamic menu item force-highlights/expands when landing on the dashboard.

`SideBarMenuItem.jsx` previously applied `fw-bold` to *every* root menu item's text whenever `pathname === '/'` (no per-item check at all) — removed; there is no bold-on-selection styling now.

### Adding a New Theme to themeMap
When adding a theme variant, include `--sidebar-popup-border` with a value that contrasts against that variant's `--sidebar-bg`:
- Dark sidebar (e.g. navy, black): use `rgba(255, 255, 255, 0.2–0.3)`
- Light sidebar (e.g. white): use a primary-tinted value like `rgba(r, g, b, 0.3–0.4)` derived from `--primary`

### Changing `--primary` (or other semantic theme colors)
Only the `default` theme is reachable — `ACTIVE_THEME` in `themeMap.js` is a fixed constant, not runtime-switchable; `oceanBlue` is dead config. When changing `--primary`:
1. Update **both** `default.light` and `default.dark` in `themeMap.js` (unless the ask is explicitly mode-specific) — this codebase's convention is brand colors apply mode-independently.
2. Also update `$primary` in `src/scss/abstracts/_bs-custom.scss` (compile-time). This is a **separate value** from the runtime CSS variable — it feeds Bootstrap's own `$theme-colors` map, so Bootstrap-native generated utilities (`.text-primary`, `.bg-primary`, `color-contrast()`-based text) only pick up the new color if this is kept in sync.
3. `--on-primary` (see Key CSS Variables) auto-recomputes contrast text for anything using `var(--on-primary)`, but it does **not** retroactively fix existing hardcoded `color: $white` / `color: #fff` sitting next to `background: var(--primary)` in custom SCSS — grep for those and convert manually. Already converted: `_ui-button.scss` (`.btn-primary`, `.tp-btn.btn-primary:hover`, `.light.btn-primary:hover`, `.btn-outline-primary:hover`/active), `_ui-badge.scss` (`.badge-primary`), `DataTable.jsx`/`.css` inline styles, `_table-basic.scss` (`.thead-primary`, `.primary-table-bordered`, `.primary-table-bg-hover`).
4. `--nav-headbg` / `--sidebar-bg` (and `--headerbg` in dark mode only) are set to the *same* value in every existing theme variant — treat them as coupled when changing sidebar/header colors, or the header will visually clash against the sidebar.

### Dead Template SCSS — verify JSX usage before wide color/style sweeps
`src/scss` still carries most of the purchased CryptoZone/DezignZone template. Confirmed **not rendered by any live route** (checked: no matching classNames/selectors in real JSX): `_crypto.scss`, `_banking.scss`, `_coin-details.scss`, `_message.scss`, `_homepage.scss` (the template demo, not the real `HomePage.jsx`), `_email.scss`, `_page-auth.scss`, `_activity.scss`, `_dashboard-1.scss`, `_ui-pagination.scss`/`_ui-pagination-frontend.scss` (app has no Bootstrap `.page-item`/`.page-link` usage), `_table-datatable.scss`'s `.dataTables_wrapper`/`.paginate_button` rules (jQuery DataTables plugin classes — this app has no jQuery dependency). A global `var(--primary)`-as-background grep will hit 150+ spots across these files; don't touch them without confirming the class is actually used in JSX first — the real, live table/button/badge styling lives in `_ui-button.scss`, `_ui-badge.scss`, `_table-basic.scss`, and `DataTable.jsx`/`.css`.

### Dimension Fields Hook (`src/accounting/components/DynamicDimensions/useCompanyDimensions.js`)
Reusable hook that fetches and structures company dimensions. Replaces duplicated `useMemo` + `useGET` blocks that existed in `LedgerReportSummary`, `TrialBalanceReport`, and `MultiVoucher365`.
```js
const { dimensionFields, orderedDimensions, availableDimensions, dimensionLoading } =
  useCompanyDimensions({ ordered: true }); // ordered: false → raw flat API array
```
- `ordered: true` (default): tree-traversal order, parent before children
- `ordered: false`: raw flat array as returned by `API.CompanyDimensions_DD`
- `dimensionFields` includes full field shape: `id`, `parentId`, `isDynamic`, `type`, `required`, `displayFieldNameKey`, `displayOrder`
- **Linked vs flat (2026-10-26):** items cascade parent → child only when CommonSetup's `CompanyDimensionItemsMapping` section is configured. When it reports `NotConfigured`, the hook sets `parentId: null` on every field, so every consumer renders flat with no change of its own (they all derive the cascade from that one value). A failed request, a missing section or `Error` keep it linked. `hierarchy: 'always'` opts out — only the mapping screen uses it. In flat mode voucher submits send every dimension a row left empty as `{ id: null, name: null }` (via `flatDimensionIds` → `buildDimensionItem`'s 3rd arg), so the dimension chain is still in the payload. The mapping screen fetches items with `isMappingConsidered: false` (an opt-in `useDimensionOptions` arg; other callers send nothing) and may save an empty mapping after a warning (2026-11-05). See [dynamic-dimensions-cross-report.md](.claude/memory/dynamic-dimensions-cross-report.md).

### Cross-Report Navigation Hook (`src/accounting/hooks/useReportNavigation.js`)
Centralises filter carry-forward/back between report pages. State lives in `location.state` only — no sessionStorage. Browser history preserves it on refresh; fresh sidebar click gives `null` → clean state.
```js
const { myFilters, resolvedDimensions, rowIdentity, isDeepNavigation, navigateTo, goBack } =
  useReportNavigation('glSummaryReportPageFilter');
```
- `myFilters` — always `{}` minimum, **never** null/undefined. Use `Object.keys(myFilters ?? {}).length > 0`, not `if (myFilters)` — empty object is truthy and will overwrite default form values (e.g. `branchIds`) if not guarded.
- `resolvedDimensions` — synchronous parse of `myFilters.dimensionItem` (was `metaData` before the backend rename) → `{ 'dimension_<guid>': selectedItemGuid }`. No API calls in the hook.
- `navigateTo(route, { targetFilterKey, targetFilters, selfFilters?, selfRowIdentity? })` — pushes forward; spread `...queryParams` into `targetFilters` so `dimensionItem` travels with it.
- `goBack()` — restores full `allFilters` envelope to previous report.

### Dimension Cascade + Restoration in Report Filters (`useDimensionCascade`, 2026-11-05)
Every report filter (Trial Balance, Ledger Summary, General Ledger, Financial, Transaction Report, InvoiceListFilters, DashboardFilters) gets its parent → child dimension cascade from ONE hook, `src/accounting/components/DynamicDimensions/useDimensionCascade.js`. **Use it in any new or rewritten filter; don't hand-write the cascade/restore effects again.**
```js
const { getDimensionOptions, handleDimensionChange } = useDimensionCascade({
  dimensionFields, watch, setValue, restoredDimensions: resolvedDimensions
});
```
1. **Apply values — still the caller's job:** `setValue('dimension_<guid>', guidString)` per resolved dimension (or spread `resolvedDimensions` into initial values). Guard other restored fields with `if (!isEmptyObject(filtering))` (NOT `if (filtering)`).
2. **Children's options — the hook does it:** `setValue` bypasses `onChangeHandler`, so the hook's own effect calls `ensureOptions(childId, parentItemId)` for every restored parent, and re-runs when `dimensionFields` arrive (hard reload).

`dimensionItem` shape: `{ [dimId: GUID]: { id: selectedItemId: GUID } }` — all GUIDs, root first. Produced by `dimensionResolver(formData)` in `src/accounting/components/GLmodule/Helpers365/initialConfiguration.js`. The shared filter layout (`FilterSection` + `reportFilterLayout.js`) and the deleted `Forms.jsx` / `CreateFinancialReport.jsx` are covered in [report-filter-revamp.md](.claude/memory/report-filter-revamp.md).

## Known Patterns
- Voucher bank reference (single + batch, 2026-11-23): every bank account (Bank recon GL) needs a `reference` - a validation error under that row's Reference field. With exactly ONE bank account in a voucher, submit silently copies its reference into the other rows whose Reference is empty (never overwrites, and wins over any non-bank reference); two or more copy nothing. With NO bank account, a single reference text (one row, or several rows with identical text) is copied into the empty rows; two different references change nothing. No two bank rows in a voucher may share a reference (trimmed, case-sensitive; same bank account split over two rows included). A note under the row table says what will happen. Batch: a row may not hold two bank accounts. No modal, no Copy button. Rules live in `Helpers365/bankReference.js`. See [voucher-bank-reference.md](.claude/memory/voucher-bank-reference.md).
- DataTable row actions (2026-11-17): an action's `componentCode` is checked first — without that code on the current menu it never renders; then `isShow(row)` (required) decides per row. No `componentCode` = `isShow` alone. Give Edit/Delete their `AccountingComponentCode.Update`/`Delete` and keep `isShow` for page logic only. See [voucher-list-permissions.md](.claude/memory/voucher-list-permissions.md).
- Dropdown menus: every virtualising select uses the ONE shared `VirtualizedMenuList` (`src/common/components/CustomInputComponents/`) — full list up to 100 options, virtualised above; a field can force either with `virtualize: true | false`. Don't reintroduce a per-controller copy. Select controllers must pass react-select the option OBJECT from `options` as `value` (react-select matches the open-at-selected position by reference). See `.claude/memory/dropdown-virtualization.md`.
- Time-of-day fields: use `AccTimePickerController` (`src/accounting/components/common/`, 2026-11-09) — rsuite like `AccDatePickerController`, so the selected hour/minute takes the same `--rs-bg-active` colour as a selected date; the form value stays an `"HH:mm"` string. Not `<input type="time">`: its pop-up list is drawn by the browser and ignores page CSS (first used by the voucher-template reminder modal).
- Back navigation (every module): the control-panel arrow from `AccPageTitle`'s `isBack` (history back) or `isBackCallback` (fixed destination). Never a "Back to List" / "Back" button in the card header - the asset module's were all replaced 2026-11-10. List and menu-entry pages get no arrow. See [asset-management-guide.md](.claude/memory/asset-management-guide.md).
- PerfectScrollbar needs `updateScroll()` after animated content changes (use 400ms delay)
- Use `suppressScrollX: true` to avoid unwanted horizontal scrollbar
- Blur/click conflict fix: `onMouseDown={(e) => e.preventDefault()}` on clickable elements near inputs
- Collapsed sidebar popouts: `position: absolute; left: 100%` with `var(--sidebar-bg)` background

## Accumulated Knowledge (project-level docs)
@.claude/memory/report-navigation-hook.md
@.claude/memory/dynamic-dimensions-cross-report.md
@.claude/memory/voucher-checkbox-isignore.md
@.claude/memory/api-payload-guards.md
@.claude/memory/dashboard-api-integration.md
@.claude/memory/navigation-responsive-architecture.md
@.claude/memory/css-layout-viewport-gotchas.md
@.claude/memory/asset-management-guide.md
@.claude/memory/datatable-filter-export-gap.md
@.claude/memory/journals-split-migration.md
@.claude/memory/docker-build-lockfile-fix.md
@.claude/memory/batch-voucher-drcr-redesign.md
@.claude/memory/asset-group-create-tree-mapping.md
@.claude/memory/row-wise-attachment-system.md
@.claude/memory/voucher-report-display-fixes.md
@.claude/memory/voucher-particular-field-resize.md
@.claude/memory/permission-fallback-exceptions.md
@.claude/memory/playwright-visual-debug-setup.md
@.claude/memory/voucher-keyboard-navigation.md
@.claude/memory/voucher-reporting-currency-rates.md
@.claude/memory/voucher-validation-error-paths.md
@.claude/memory/autocomplete-programmatic-replay.md
@.claude/memory/voucher-cheque-section.md
@.claude/memory/voucher-date-defaults.md
@.claude/memory/system-setup-status.md
@.claude/memory/released-versions-dashboard.md
@.claude/memory/cheque-printing.md
@.claude/memory/asset-barcode-labels.md
@.claude/memory/landing-page.md
@.claude/memory/user-pictures.md
@.claude/memory/report-filter-revamp.md
@.claude/memory/requisition-view-in-voucher.md
@.claude/memory/voucher-list-permissions.md
@.claude/memory/requisition-dashboard-filter-mode.md
@.claude/memory/requisition-submit-flow.md
@.claude/memory/in-app-notifications.md
@.claude/memory/voucher-bank-reference.md

## Known Limitations
- Bootstrap utility classes (`.bg-info`, `.badge-danger`, etc.) are compile-time from `$theme-colors` — they don't respond to runtime CSS variable changes from themeMap
- `.btn-primary/secondary/success/info/warning/danger` and their outline variants are overridden in `_ui-button.scss` to use CSS variables — they DO respond to themeMap
- Dark structural colors (`$d-bg`, `$dark-card`, `$d-border`) are shared across all themes (SCSS compile-time, `_variable.scss`) — `$dark-card` backs real Bootstrap `.card` in dark mode (separate from the `--card-bg` CSS var); `$d-bg` (`#110e15`) is mirrored into `themeMap.js`'s dark `--body-bg` so the page background and popovers/dropdowns/accordions share the same dark tone
- `ThemeDemo.js` / `dezThemeSet` is a layout preset system; themeMap supersedes it for colors only
- SCSS `$primary`/`$danger`/etc. don't respond to runtime theme changes — use `var(--primary)`/`var(--danger)` instead
- Breadcrumb `motherMenu` (`li.active`) **no longer uses `var(--primary)`** — it and the `/` separators now read `var(--breadcrumb-active-text)`, themed per variant, so both modes are legible from one token and the dark block no longer hardcodes `#fff`. (The old note here said primary was near-invisible in *dark* themes; measured, the real failure was **light** mode — `#c2c5cc` on the white `.page-titles` bar at 1.73:1, while the dark override already forced white.) `AccPageTitle.jsx` also carried an inline `color: var(--on-secondary)`; that has been removed — it only looked right while `--on-secondary` was undefined, since an invalid `var()` on an inherited property falls back to `inherit`.
- `.page-titles h4` in `_ui-breadcrumb.scss` still uses `var(--primary)` and would hit the same 1.73:1 problem — left alone because **no component renders an `<h4>` inside `.page-titles`** (verified); it is dead template CSS
- Sidebar mini/full SCSS previously hardcoded `color: $white` for hover icon states — always use `var(--sidebar-menu-hover-text)` instead
- Mini sidebar (`_sidebar-mini-nav.scss`) base `li > ul` had `background: #fff` hardcoded — changed to `var(--sidebar-bg)` so dark themes render correctly

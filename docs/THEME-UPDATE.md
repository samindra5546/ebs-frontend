# Theme System

## Approach

Added a dark theme with a maroon/wine color palette. Migrated hardcoded sidebar and header colors to CSS custom properties so both light and dark themes can override them. Added a theme toggle button to the sidebar footer with `localStorage` persistence. Introduced a central **theme map** (`src/context/themeMap.js`) that defines complete color palettes for multiple themes and applies them at runtime via inline CSS custom properties.

## Color Palette

### Dark Version Colors (`_variable.scss`)

| Variable | Before | After | Role |
|----------|--------|-------|------|
| `$d-border` | `#3a2d60` | `#2a0a11` | Dark border color |
| `$d-bg` | `#15073a` | `#110e15` | Page background |
| `$dark-card` | `#25164f` | `#211720` | Card / sidebar / header background |
| `$dark_bg_lighter` | `#1e2a4a` | `#411d2b` | Lighter accent (pulse ring) |
| `$d-accent` | — | `#430e18` | **New** — dark accent (pulse dot) |

The previous palette was purple-based. The new palette uses deep maroon/wine tones.

## New CSS Custom Properties

Eight new custom properties were introduced. They are defined in `:root` (light) and overridden under `[data-theme-version='dark']`.

| Property | Light Value | Dark Value | Used For |
|----------|-------------|------------|----------|
| `--sidebar-menu-text` | `#737b8b` | `$d-ctd` (`#ddd`) | Sidebar menu link text |
| `--sidebar-menu-icon` | `#96a0af` | `$d-ctl` (`#828690`) | Sidebar menu icons & SVG fills |
| `--sidebar-info-text` | `#393939` | `$d-ctd` (`#ddd`) | Header info span text |
| `--sidebar-dropdown-text` | `#000` | `$d-ctd` (`#ddd`) | Sidebar dropdown text & icon |
| `--sidebar-search-icon` | `#6e6e6e` | `$d-ctl` (`#828690`) | Sidebar search icon |
| `--sidebar-search-close` | `#000` | `$d-ctd` (`#ddd`) | Sidebar search close icon |
| `--header-pulse-bg` | `#fe8630` | `$d-accent` (`#430e18`) | Header notification pulse dot |
| `--header-pulse-ring` | `#d8b9c3` | `$dark_bg_lighter` (`#411d2b`) | Header notification pulse ring |

The three pre-existing properties (`--nav-headbg`, `--sidebar-bg`, `--headerbg`) were already defined but only for light mode. Dark overrides were added in `_dark-reset.scss`.

## Files Modified (7)

### 1. `src/scss/abstracts/_variable.scss`

Updated dark palette variables from purple to maroon/wine. Added `$d-accent`.

```diff
-$d-border: #3a2d60;
-$d-bg: #15073a;
-$dark-card: #25164f;
-$dark_bg_lighter: #1e2a4a;
+$d-border: #2a0a11;
+$d-bg: #110e15;
+$dark-card: #211720;
+$dark_bg_lighter: #411d2b;
+$d-accent: #430e18;
```

### 2. `src/scss/layout/theme/_theme-bg.scss`

Added the 8 new custom properties to the `:root` block (light defaults).

```diff
 :root {
   --nav-headbg: #ffffff;
   --sidebar-bg: #ffffff;
   --headerbg: transparent;
+  --sidebar-menu-text: #737b8b;
+  --sidebar-menu-icon: #96a0af;
+  --sidebar-info-text: #393939;
+  --sidebar-dropdown-text: #000;
+  --sidebar-search-icon: #6e6e6e;
+  --sidebar-search-close: #000;
+  --header-pulse-bg: #fe8630;
+  --header-pulse-ring: #d8b9c3;
 }
```

### 3. `src/scss/layout/version-dark/_dark-reset.scss`

Added dark overrides for all 8 new properties under `[data-theme-version='dark']`.

```diff
 [data-theme-version='dark'] {
   --nav-headbg: #{$dark-card};
   --sidebar-bg: #{$dark-card};
   --headerbg: #{$dark-card};
+  --sidebar-menu-text: #{$d-ctd};
+  --sidebar-menu-icon: #{$d-ctl};
+  --sidebar-info-text: #{$d-ctd};
+  --sidebar-dropdown-text: #{$d-ctd};
+  --sidebar-search-icon: #{$d-ctl};
+  --sidebar-search-close: #{$d-ctd};
+  --header-pulse-bg: #{$d-accent};
+  --header-pulse-ring: #{$dark_bg_lighter};
```

### 4. `src/scss/layout/sidebar/_sidebar-global.scss`

Replaced 8 hardcoded color values with CSS custom properties:

| Selector | Before | After |
|----------|--------|-------|
| `.metismenu > li a > i` (icon) | `#969ba0` | `var(--sidebar-menu-icon)` |
| `.metismenu > li > a` (text) | `#737b8b` | `var(--sidebar-menu-text)` |
| `.metismenu > li > a i` | `#96a0af` | `var(--sidebar-menu-icon)` |
| `.metismenu > li > a svg path` | `#96a0af` | `var(--sidebar-menu-icon)` |
| `.metismenu > li > a g [fill]` | `#8088a1` | `var(--sidebar-menu-icon)` |
| `.metismenu a` (link text) | `#737b8b` | `var(--sidebar-menu-text)` |
| `.header-info2 span` | `#393939` | `var(--sidebar-info-text)` |
| `.sidebar-dropdown` + `.sidebar-select i` | `#000` | `var(--sidebar-dropdown-text)` |

### 5. `src/scss/layout/header/_header-global.scss`

Replaced 2 hardcoded pulse colors with CSS custom properties:

```diff
-.pulse-css { background: #fe8630; }
+.pulse-css { background: var(--header-pulse-bg); }

-.pulse-css:after, .pulse-css:before { background-color: #d8b9c3; }
+.pulse-css:after, .pulse-css:before { background-color: var(--header-pulse-ring); }
```

### 6. `src/context/ThemeContext.jsx`

- Added `selectedTheme` to state (default `'light'`)
- Added `toggleTheme()` callback — flips between `'light'` and `'dark'`, sets `data-theme-version` on `<body>`, persists to `localStorage`
- On mount, reads `localStorage.getItem('selectedTheme')` and applies it (instead of hardcoded `'light'`)
- Exposed `selectedTheme` and `toggleTheme` in context value
- `ToastContainer` now uses `theme={selectedTheme}` instead of `theme="light"`
- Re-enabled `'dark'` option in `backgroundOption` array

### 7. `src/common/components/NavigationPanels/SideBar.jsx`

- Added theme toggle button at sidebar bottom (below PerfectScrollbar, above `</div>`)
- Shows sun icon (`BsSunFill`) in dark mode, moon icon (`BsMoonStarsFill`) in light mode
- Label text shown when sidebar is expanded, icon-only when collapsed
- Replaced 3 hardcoded search icon colors with `var(--sidebar-search-icon)` and `var(--sidebar-search-close)`

## Theme Map System

### New File: `src/context/themeMap.js`

Central theme configuration that replaces the old `data-primary`/`data-secondary`/`data-nav-headerbg`/`data-headerbg`/`data-sidebarbg` attribute system with inline CSS custom properties.

**Exports:**
- `ACTIVE_THEME` — string constant selecting the active theme (programmer changes this)
- `themeMap` — object mapping theme IDs to `{ label, light: {...}, dark: {...} }` color definitions
- `applyTheme(themeId, mode)` — applies a theme variant to the document

**Utility functions (internal):**
- `hexToRgb(hex)` — parse hex color to `{ r, g, b }`
- `rgbToHsl(r, g, b)` / `hslToHex(h, s, l)` — color space conversions
- `adjustLightness(hex, amount)` — HSL-based lightness adjustment for derived colors
- `generateDerivedColors(primary, secondary)` — computes `--rgba-primary-1..9`, `--rgba-secondary-1..9`, `--primary-hover`, `--primary-dark`, `--secondary-dark`

**Shipped themes:**

| Theme ID | Label | Description |
|----------|-------|-------------|
| `default` | Default | Matches the original app colors exactly |
| `oceanBlue` | Ocean Blue | Blue/teal palette with distinct light and dark variants |

Each theme defines all of these CSS variables for both `light` and `dark` modes:

| Variable | Description |
|----------|-------------|
| `--primary`, `--secondary`, `--accent` | Brand colors |
| `--success`, `--info`, `--warning`, `--danger` | Semantic colors |
| `--light` | Light background |
| `--nav-headbg`, `--sidebar-bg`, `--headerbg` | Chrome backgrounds |
| `--sidebar-menu-text`, `--sidebar-menu-icon` | Sidebar text/icon colors |
| `--sidebar-info-text`, `--sidebar-dropdown-text` | Sidebar info/dropdown colors |
| `--sidebar-search-icon`, `--sidebar-search-close` | Sidebar search colors |
| `--header-pulse-bg`, `--header-pulse-ring` | Header notification pulse |

Plus auto-generated derived colors: `--rgba-primary-1..9`, `--rgba-secondary-1..9`, `--primary-hover`, `--primary-dark`, `--secondary-dark`.

### Modified: `src/context/ThemeContext.jsx`

- Imported `ACTIVE_THEME` and `applyTheme` from `./themeMap`
- `toggleTheme()` now calls `applyTheme(ACTIVE_THEME, next)` instead of manually setting `data-theme-version`
- Init `useEffect`: replaced 6 color-related `body.setAttribute()` calls (`data-primary`, `data-secondary`, `data-nav-headerbg`, `data-headerbg`, `data-sidebarbg`, `data-secondary`) with a single `applyTheme(ACTIVE_THEME, savedTheme)` call
- Layout-related attributes (`data-layout`, `data-sidebar-style`, `data-sidebar-position`, `data-header-position`, `data-container`, `direction`) remain unchanged

### Modified: `src/scss/abstracts/_bs-custom.scss`

Added `--warning` and `--info` as CSS custom properties in the `:root` block (they were previously SCSS-only variables). This allows the theme map to override them at runtime.

```diff
   --danger: #{$danger};
+  --warning: #{$warning};
+  --info: #{$info};
   --light: #{$light};
```

## How the Theme System Works

```
Page load:
  ThemeContext useEffect → applyTheme('default', savedTheme)
    → Sets --primary, --secondary, --danger, --warning, --info, --success
      + --rgba-primary-1..9, --rgba-secondary-1..9
      + --primary-hover, --primary-dark, --secondary-dark
      + --nav-headbg, --sidebar-bg, --headerbg, --sidebar-menu-text, etc.
      (all on document.documentElement.style → inline wins over SCSS :root)
    → Sets body[data-theme-version] = 'light'|'dark'
      (triggers existing SCSS dark structural rules)

User clicks light/dark toggle:
  toggleTheme() → applyTheme('default', 'dark')
    → Same flow, using the dark variant colors from themeMap

Programmer changes theme:
  Edit ACTIVE_THEME = 'oceanBlue' in themeMap.js → rebuild → new palette active
```

### What stays unchanged

- **`ThemeDemo.js` / `dezThemeSet`**: Layout preset system (sidebar style, header position, container). Theme map supersedes it for colors only.
- **`_theme-color.scss`**: `[data-primary='color_X']` / `[data-secondary='color_X']` loops become dead code when theme map is active (we no longer set those attributes). Safe to remove later.
- **`_theme-bg.scss`**: `[data-nav-headerbg]`/`[data-sidebarbg]`/`[data-headerbg]` loops remain as fallbacks. Inline CSS vars from `applyTheme()` override them.
- **`_dark-reset.scss` / `_dark-global.scss`**: All 300+ dark structural rules stay compile-time SCSS.

## Known Limitations

1. **Bootstrap utility classes** (`.btn-warning`, `.bg-info`, `.badge-danger`) are compile-time from `$theme-colors`. They won't respond to runtime CSS variable changes. Only matters if different themes use different warning/info/success/danger colors.
2. **Dark structural colors** (`$d-bg`, `$dark-card`, `$d-border`) are shared across all themes. Making them per-theme would require promoting ~306 SCSS usages to CSS custom properties — a separate effort.
3. **Brief flash on alternate themes**: SCSS `:root` defaults show for ~1 frame before `applyTheme()` runs. Invisible for `default` theme. Negligible for alternates.

## Verification

- `npm run dev` — default theme in light mode looks identical to current behavior
- Toggle to dark mode — looks identical to current dark theme
- Change `ACTIVE_THEME` to `'oceanBlue'` in `themeMap.js` — light mode shows ocean blue palette, dark mode shows its dark variant
- Verify `--primary`, `--warning`, `--info`, etc. are set on `<html>` element via browser DevTools
- Verify sidebar, header, toast notifications all respond to theme colors
- Verify `localStorage` persistence — refresh page, theme mode is preserved
- Theme selection persists across page refresh (check `localStorage.selectedTheme`)
- Collapsed sidebar shows icon-only toggle; expanded sidebar shows icon + label

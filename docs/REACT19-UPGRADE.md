# React 18 to React 19 Upgrade

## Approach

Conservative upgrade — only updated what's necessary to run React 19. Deprecated patterns like `forwardRef`, `defaultProps`, and `propTypes` were left untouched as they still work in React 19.

## Dependency Changes

| Package | Before | After | Reason |
|---------|--------|-------|--------|
| `react` | `^18.2.0` | `^19.0.0` | Core upgrade |
| `react-dom` | `^18.2.0` | `^19.0.0` | Core upgrade |
| `rsuite` | `5.65.0` | `5.83.4` | Fixes `findDOMNode` crash (uses optional chaining in 5.83.4) |
| `@tanstack/react-query` | `^4.29.7` | `^4.43.0` | Adds React 19 peer dep support |
| `react-quill` | `^2.0.0` | **Removed** | Uses `findDOMNode` internally, crashes on React 19 |
| `react-quill-new` | — | `^3.8.3` | Maintained fork with React 19 support |

## npm Overrides Added

Several packages list only React 16-18 as peer deps but work fine with React 19. Overrides were added to suppress install errors:

- `react-diff-viewer` (updated from `^18.2.0` to `^19.0.0`)
- `react-helmet-async`
- `react-dropzone`

## Source Code Changes

### `src/adminPanel/pages/EmailTemplate.jsx`

```diff
- import ReactQuill from 'react-quill';
- import 'react-quill/dist/quill.snow.css';
+ import ReactQuill from 'react-quill-new';
+ import 'react-quill-new/dist/quill.snow.css';
```

### `src/index.jsx`

```diff
- import 'react-bootstrap/dist/react-bootstrap';
+ import 'react-bootstrap';
```

The CJS dist bundle (`react-bootstrap/dist/react-bootstrap.js`) embeds a copy of `react-is` that accesses `React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner` without optional chaining. This crashes on React 19 because the property was removed. The default ESM entry (`react-bootstrap/esm/index.js`) handles this safely with optional chaining.

## Runtime Issues Fixed

### Issue 1: `TypeError: Cannot read properties of undefined (reading 'ReactCurrentOwner')`

**Root cause:** React 19 removed `React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED` entirely (renamed to `__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE` with a completely different internal structure). Libraries that accessed the old property without optional chaining crashed immediately.

**Affected package:** `react-bootstrap/dist/react-bootstrap.js` (line 601) — bundled `react-is` accesses `ReactCurrentOwner` directly without optional chaining.

**Fix:** Changed the react-bootstrap import in `src/index.jsx` from the CJS dist bundle to the default ESM entry point (which uses optional chaining).

### Issue 2: Docker — `Uncaught ReferenceError: exports is not defined`

**Root cause:** An initial `reactInternalsCompat()` Vite plugin was added to `vite.config.mjs` to shim the removed `__SECRET_INTERNALS` property. The plugin appended CJS-style `exports.__SECRET_INTERNALS...` code to React's CJS modules. During production bundling, Rollup included the `exports` reference literally in the ESM output — but `exports` is not defined in browser ESM context, causing the crash when the Docker container served the built files.

**Fix:** Removed the plugin entirely. It was no longer needed because:
- `react-bootstrap` import was already switched to ESM (uses optional chaining)
- `react-dropzone-uploader` was removed as an unused dependency
- All remaining packages that reference `SECRET_INTERNALS` use safe guards:
  - `rc-util` — type-checks before accessing (`typeof === 'object'`)
  - `@react-aria/ssr` — full optional chaining
  - `@loadable/component` — re-exports its own internals, not React's
  - `rsuite` — accesses `ReactDOM.__SECRET_INTERNALS` (separate concern, guarded by version check)

## Unused Packages Removed (32)

Audited every dependency against actual imports in `src/`. Removed packages with zero references.

### Dependencies removed (31)

| Package | Reason |
|---------|--------|
| `@dnd-kit/modifiers` | Not imported (other @dnd-kit packages are used) |
| `@fullcalendar/daygrid` | No @fullcalendar usage in src |
| `@fullcalendar/interaction` | No @fullcalendar usage in src |
| `@fullcalendar/react` | No @fullcalendar usage in src |
| `@fullcalendar/timegrid` | No @fullcalendar usage in src |
| `@n8tb1t/use-scroll-position` | Not imported |
| `@tanem/react-nprogress` | Not imported |
| `chart.js` | Not imported |
| `leaflet` | Only CSS was imported; `react-leaflet` never used — entire feature is dead code |
| `lightgallery` | Only referenced by local SCSS, no JS import |
| `nouislider` | Not imported |
| `nouislider-react` | Not imported |
| `nprogress` | Not imported |
| `p-min-delay` | Not imported |
| `react-bootstrap-pagination-control` | Not imported |
| `react-chartjs-2` | Not imported |
| `react-color` | Not imported |
| `react-confirm-alert` | Not imported |
| `react-dropzone-uploader` | Not imported (`react-dropzone` IS used) |
| `react-fast-marquee` | Not imported |
| `react-form-stepper` | Not imported |
| `react-leaflet` | Not imported |
| `react-linear-gradient-picker` | Not imported |
| `react-multiselect-dropdown-bootstrap` | Not imported |
| `react-redux` | Not imported — project uses React Query + context for state |
| `react-slider` | Not imported |
| `react-sparklines` | Not imported |
| `react-table` | Not imported (only `@tanstack/react-table` is used) |
| `redux` | Not imported |
| `redux-thunk` | Not imported |
| `swiper` | Not imported |
| `web-vitals` | Not imported |

### DevDependencies removed (1)

| Package | Reason |
|---------|--------|
| `@hookform/devtools` | Not imported |

### Related cleanup

- Removed dead `import 'leaflet/dist/leaflet.css'` from `src/index.jsx`
- Removed `@fullcalendar/react` and `react-dropzone-uploader` overrides (packages no longer installed)

## What Was NOT Changed

These patterns are deprecated in React 19 but still functional — left as-is for a future cleanup pass:

- `forwardRef` usage (13 files)
- `defaultProps` (2 files)
- `propTypes` (23 files)
- Entry point `src/index.jsx` already uses `createRoot` (React 18 API, still valid)

## Verification

- `npm install` — completed with no peer dependency errors
- `npm run build` — succeeded with no compilation errors (44.34s)

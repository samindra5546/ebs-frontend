# CLAUDE.md - USB Accounting Frontend

## Project Overview
React 18 + Vite 5 accounting application with multi-module navigation, branch management, and themed UI.

## Quick Reference

### Tech Stack
- React 18.2, Vite 5.4, React Router v6
- Redux + React Query for state
- React Bootstrap + RSuite for UI
- SCSS (SMACSS architecture in `src/scss/`)
- PerfectScrollbar for custom scrollbars
- React Hook Form + Yup for forms

### Dev Commands
```bash
npm run dev       # Start dev server (port 3000)
npm run build     # Production build (output: /build)
npm run lint      # ESLint
npm run format    # Prettier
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

### Key CSS Variables
- `--sidebar-bg` — Sidebar background (themed)
- `--primary` — Primary color
- `--nav-headbg` — Nav header background
- `--headerbg` — Header background

### Git Workflow
- Working branch: `samindra`
- Main branch: `master`

## Known Patterns
- PerfectScrollbar needs `updateScroll()` after animated content changes (use 400ms delay)
- Use `suppressScrollX: true` to avoid unwanted horizontal scrollbar
- Blur/click conflict fix: `onMouseDown={(e) => e.preventDefault()}` on clickable elements near inputs
- Collapsed sidebar popouts: `position: absolute; left: 100%` with `var(--sidebar-bg)` background

// ============================================================
// App-shell feature flag
// ============================================================
// Selects which application shell `src/outlets/AuthorizedOutlet.jsx` mounts.
//
//   'odoo'    — Odoo-pattern shell: 46px top navbar + full-screen app-grid
//               switcher + control panel. No left sidebar.
//   'sidebar' — the original shell (NavHeader + Header + SideBar). This is the
//               regression escape hatch: it renders the pre-redesign
//               navigation completely unchanged.
//
// To flip back to the old shell, change this ONE constant to 'sidebar'.
// Nothing else needs editing — `SideBar.jsx`, `SideBarMenuItem.jsx`,
// `NavHeader.jsx`, their SCSS and every `--sidebar-*` theme token are all
// still in place and live.
// ============================================================

export const SHELL_VARIANT = 'odoo';

export const SHELL_VARIANTS = {
  odoo: 'odoo',
  sidebar: 'sidebar'
};

export const isOdooShell = () => SHELL_VARIANT === SHELL_VARIANTS.odoo;

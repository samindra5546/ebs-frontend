// ============================================================
// Table font-size config
// ============================================================
// THE place to adjust table font sizes app-wide. Edit a value below and save —
// Vite hot-reloads it, no SCSS change needed.
//
// Each setting is EITHER:
//   - a single CSS length ('0.875rem', '13px') used on every screen, or
//   - a per-screen pair: { wide: '1rem', laptop: '0.9rem' }
//       wide   = screens wider than 1600px
//       laptop = screens 1600px wide or narrower
//     (same cutoff as the root font-size switch in `src/scss/base/_reset.scss`).
//     The tables update live when the window crosses the cutoff. Leave one
//     side out and that screen falls back to the original SCSS size.
//
// `rem` already scales by itself (root font is 14px wide / 12px laptop), so a
// single rem value is usually enough; use a pair only for a deliberate
// difference. A single `px` value does NOT scale.
//
// How it reaches the tables: `applyTableConfig()` (called once from
// `src/index.jsx`) writes each value as a CSS custom property on <html>, and
// `src/scss/components/tables/_table-basic.scss` and
// `src/scss/components/odoo/_odoo-tables.scss` read them with `var()`.
// That covers every `.table` — CommonTable, DataTable, SimpleTableBuilder
// and react-bootstrap <Table>. (SortingCommonTable was removed 2026-11-09;
// its last users moved to DataTable.)
//
// NOT covered: raw <table> elements without the `.table` class, and the batch
// voucher page, which forces its own size via `--voucher-table-font-size`
// (`Helpers365/__common_styles_365.css`, `!important`).
// ============================================================

export const TABLE_FONT_SIZE = {
  // Body cells (<td>). CommonTable/DataTable (`.odoo-table-wrap`) ship at
  // '1rem'; plain `.table`s ship at the base body size ('0.875rem').
  body: '0.875rem',
  // Column headers (<th>).
  header: '1rem',
  // Headers of tables using the `.compact-header` modifier.
  compactHeader: '0.938rem'
  // Per-screen example:
  // body: { wide: '1rem', laptop: '0.875rem' },
};

// Keep in step with the `custommq($max: 100rem)` switch in `_reset.scss`.
const LAPTOP_MAX_WIDTH_PX = 1600;

const CSS_VARIABLE_BY_KEY = {
  body: '--table-body-font-size',
  header: '--table-header-font-size',
  compactHeader: '--table-compact-header-font-size'
};

// A plain value applies everywhere; a { wide, laptop } pair picks by screen.
const resolveSize = (setting, isLaptop) =>
  setting !== null && typeof setting === 'object'
    ? setting[isLaptop ? 'laptop' : 'wide']
    : setting;

const writeVariables = (fontSize, isLaptop) => {
  const rootStyle = document.documentElement.style;
  Object.entries(CSS_VARIABLE_BY_KEY).forEach(([key, cssVariable]) => {
    const value = resolveSize(fontSize?.[key], isLaptop);
    if (value) rootStyle.setProperty(cssVariable, String(value));
    // Missing/empty: drop the variable so the SCSS `var()` fallback (the
    // original hardcoded size) applies instead.
    else rootStyle.removeProperty(cssVariable);
  });
};

// Writes the config to <html> and keeps it in sync as the window crosses the
// laptop cutoff. Call once at startup.
let removeListener = null;
export const applyTableConfig = (fontSize = TABLE_FONT_SIZE) => {
  const query = window.matchMedia(`(max-width: ${LAPTOP_MAX_WIDTH_PX}px)`);
  writeVariables(fontSize, query.matches);

  removeListener?.();
  const onChange = (event) => writeVariables(fontSize, event.matches);
  query.addEventListener('change', onChange);
  removeListener = () => query.removeEventListener('change', onChange);
};

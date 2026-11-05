/**
 * Shared grid/spacing for the report filter panels.
 *
 * Two tiers, because they apply to different sets of screens:
 *
 * 1. FIELDSET_STYLE + FIELD_ROW_GUTTER - the density. Used by EVERY report
 *    filter panel: the four Activity Report filters (Supplier/Customer via
 *    ActivityReportFilter.jsx, Employee, Feeder) and everything rendered by
 *    GeneralFilters.jsx - the five summary reports plus the Customer, Supplier
 *    and Bank Ledger reports. They each hardcoded the same 0.825rem box before,
 *    which is how they drifted; this is the one place those numbers live now.
 *
 * 2. HALF_SECTION / FULL_SECTION - the section grouping, currently used by the
 *    Activity Report filters only. GeneralFilters' own callers keep their
 *    existing two-up section widths.
 *
 * The Activity filters group fields by what they DO rather than by one
 * catch-all "General Selection":
 *
 *   [ Report Options | Date Range ]     two fields each, so they share a row
 *   [ Account Selection            ]    the dropdowns, four across
 *
 * Report Type and Ignore Zero Balance are report BEHAVIOUR - neither picks an
 * account, and Report Type does not even reach the payload (it swaps the
 * endpoint). Payment Mode stays with GL / Group / Party because it is a
 * selection too, and specifically a cascade INTO the GL list.
 *
 * The two half sections must stay ADJACENT in a filter's `sections` array, or
 * they cannot share a row.
 */

/**
 * The two section shapes, each pairing a section's own width with the field
 * grid that suits it.
 *
 * They travel together deliberately: a field grid only makes sense relative to
 * how wide its section is. Four-across fields inside a half-width section would
 * be a quarter of a quarter of the viewport, and two-across fields inside a
 * full-width one leave an empty right half.
 */

/** Shares its row with the other half section from lg up; stacks below that. */
export const HALF_SECTION = {
  col: { xs: 12, lg: 6 },
  fieldCol: { xs: 12, sm: 6 }
};

/** Owns its row at every width, so its fields get the wider four-across grid. */
export const FULL_SECTION = {
  col: { xs: 12 },
  fieldCol: { xs: 12, md: 6, lg: 4, xl: 3 }
};

/**
 * Field grid for a full-width Dimensions section (2026-11-05). Dimension items
 * are short names (SBU, City, Hub...), so they pack tighter than other fields:
 * six across from xxl (>= 1400px), four from lg, then three / two / one.
 *
 * `xl` repeats `lg` on purpose - Bootstrap would inherit it, but the loading
 * skeleton (InputLoaderSkeleton) is sized from these same keys and falls back
 * to its own default for any it is not given.
 */
export const DIMENSION_FIELD_COL = {
  xs: 12,
  sm: 6,
  md: 4,
  lg: 3,
  xl: 3,
  xxl: 2
};

/**
 * Fieldset chrome, tightened from the uniform 0.825rem box every one of these
 * filters used.
 *
 * The bottom is the smallest of the four: each field row already ends in its
 * own gutter (see FIELD_ROW_GUTTER), so an equal pad there read as a band of
 * dead space under a single row of controls - which is most sections here.
 */
export const FIELDSET_STYLE = {
  padding: '0.25rem 0.75rem 0.5rem',
  marginBottom: '0.75rem'
};

/**
 * `g-2` (0.5rem) rather than Bootstrap's default 1.5rem.
 *
 * It sets the gap BETWEEN controls and, as gutter-y, the gap between wrapped
 * rows - which is why the fields pass `noBottomMargin` and drop their own
 * `mb-3`: spacing comes from one place instead of a margin and a gutter
 * stacking up.
 */
export const FIELD_ROW_GUTTER = 'g-2';

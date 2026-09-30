// Helpers for the `data-testid` hooks the e2e suite (e2e/) targets.
//
// IDs are derived from props the components already carry - RHF field names,
// column keys, action keys - and never from display text except as a last
// resort, because labels get renamed ("S / C / E" -> "Sub Ledger") and a
// text-based locator breaks silently when they do.

export const slugify = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// 0001-0004 are defined once on CommonComponentCode and inherited unchanged by
// every module's code class, so they always mean CRUD. Higher codes are reused
// with different meanings across classes ('0005' is both HeroBannerStatusUpdate
// and SendEmail), so they are never used as names.
const CRUD_ACTION_NAMES = {
  '0001': 'view',
  '0002': 'add',
  '0003': 'update',
  '0004': 'delete'
};

// Stable name for a row / menu action: explicit `testId` first, then the CRUD
// meaning of its permission code, then its label/tooltip, then its position.
export const actionTestKey = (action, index) =>
  action?.testId ??
  CRUD_ACTION_NAMES[action?.componentCode] ??
  (slugify(action?.key ?? action?.tooltip ?? action?.label) || String(index));

import formatDate from '@accounting/utils/formatDate';

/**
 * Shared payload/value helpers for the master–detail document forms
 * (Stock Requisition / GRN / Stock Issue). All three submit the same shapes:
 * nullable GUIDs, nullable strings, numeric quantities and date-only strings.
 */

/** The API rejects `""` for nullable GUID/string columns — send `null`. */
export const emptyToNull = (value) =>
  value === '' || value === undefined ? null : value;

/** `formatDate` yields `yyyy-MM-dd`, which the document endpoints accept. */
export const toDateOrNull = (value) => formatDate(value) || null;

export const toNumber = (value) => Number(value) || 0;

/**
 * For dropdown-backed id fields the contract types as ints (e.g. `priority`).
 * Passes the value through untouched if the endpoint turns out to serve GUIDs,
 * rather than silently collapsing it to 0 the way `toNumber` would.
 */
export const toNumericId = (value) => {
  if (value === '' || value === null || value === undefined) return null;

  const numeric = Number(value);
  return Number.isNaN(numeric) ? value : numeric;
};

/** API date strings -> a `Date` the picker can render, without TZ drift. */
export const parseDateOnly = (value) => {
  if (!value) return '';

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return new Date(value);

  const [, year, month, day] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
};

export const findOptionName = (options = [], id, key = 'name') =>
  options.find((option) => option?.id === id)?.[key] ?? null;

/**
 * Guards the From/To pair every document filter panel carries.
 *
 * Checked on submit rather than bound declaratively on the pickers: the filter
 * form's state lives inside `CommonFilterFields`, so a page-level field config
 * can't see the `fromDate` the user is currently choosing.
 *
 * Returns an error message, or null when the range is usable — one or both
 * dates empty is valid, since both filters are optional.
 */
export const validateDateRange = (fromDate, toDate) => {
  if (!fromDate || !toDate) return null;

  return new Date(fromDate) > new Date(toDate)
    ? 'From Date cannot be greater than To Date'
    : null;
};

/**
 * The purchase reports differ from the document filters: their date range is
 * MANDATORY, not optional, so absence is an error rather than "no filter".
 *
 * `CommonFilterFields` has no required-field support, so this is checked when
 * the panel submits — see the report filter components.
 */
export const validateRequiredDateRange = (startDate, endDate) => {
  if (!startDate) return 'Start Date is required';
  if (!endDate) return 'End Date is required';

  return new Date(startDate) > new Date(endDate)
    ? 'Start Date cannot be greater than End Date'
    : null;
};

/**
 * Every document's item grid selects a product and mirrors that product's own
 * code/UoM into the row, since the payloads carry them denormalised.
 */
export const applyProductToRow = ({ setValue, rowPath, option }) => {
  // ProductDropdown serves { id, productName, sku, uomId, uomName } — `sku` is
  // what the documents' `itemCode` column holds.
  setValue(`${rowPath}.itemCode`, option?.sku ?? '');
  setValue(`${rowPath}.uomId`, option?.uomId ?? '');
  setValue(`${rowPath}.uomName`, option?.uomName ?? '');
};

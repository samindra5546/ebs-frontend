// --- other modules ---
import formatDate from '@accounting/utils/formatDate';

/**
 * Names of the date fields in a `CommonFilterFields` field list.
 *
 * Read off the fields rather than hardcoded, so renaming one only means
 * editing it in one place.
 */
export const datePickerFieldNames = (fields = []) =>
  fields
    .filter((field) => field?.type === 'datePicker')
    .map((field) => field?.name);

/**
 * Formats the named date params to `yyyy-MM-dd` before they reach a request.
 *
 * The picker hands back a Date OBJECT, and axios serialises one with
 * `toISOString()` - which shifts the calendar day for anyone east of UTC:
 * picking 17 Sep in Dhaka sends `2026-09-16T18:00:00.000Z`. `formatDate`
 * reads the local calendar date, so what was picked is what goes.
 *
 * A date that will not format is dropped rather than sent empty -
 * `CommonFilterFields` has already stripped empty values by this point, and
 * putting one back would reach the API as `&param=`.
 *
 * Same rule as the copies in SupplierUploaded / RunHistory; the bank screens
 * share this one.
 */
export const formatDateParams = (values, dateKeys = []) => {
  const next = { ...(values ?? {}) };

  dateKeys.forEach((key) => {
    if (!next[key]) return;

    const formatted = formatDate(next[key]);
    if (formatted) next[key] = formatted;
    else delete next[key];
  });

  return next;
};

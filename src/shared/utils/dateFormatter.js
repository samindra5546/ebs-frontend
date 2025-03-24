import moment from 'moment';

export const dateFormatter = (date) => {
  return date && moment(date).format('YYYY-MM-DD');
};

//filter out minutes from date
export const formattedDate = (date) => {
  const offset = new Date().getTimezoneOffset();
  const adjustedDate = moment.utc(date).add(offset, 'minutes');
  return adjustedDate.format('YYYY-MM-DD');
};

export const dateFormatterWithTime = (date) => {
  return date && moment(date).format('YYYY-MM-DD - h:mm a');
};

export const dateFormatterWithoutTime = (date) => {
  return date && moment(date).format('DD MMMM YYYY');
};
export const dateFormatterWithShortMonth = (date) => {
  return date && moment(date).format('DD MMM YY');
};

/**
 * Formats a given date string into a human-readable format: "ddd, DD MMMM, YYYY".
 * @param dateString - The date string in "YYYY-MM-DD HH:mm:ss.S" format.
 * @returns Formatted date string (e.g., "Thu, 20 February, 2025").
 */
export function formatDateWithDay(dateString) {
  if (!dateString) return null;

  return moment(dateString).format('ddd, DD MMMM, YYYY');
}

/**
 * Formats a given date string into a short month-year format with time in 12-hour format.
 *
 * @param {string} dateString - The date string to format (ISO 8601 format recommended).
 * @returns {string | null} - The formatted date string in "DD MMM YY hh:mm:ss A" format or null if input is invalid.
 *
 * @example
 * formatDateTimeWithShortMonthYear('2025-03-02T08:23:04.204');
 * Returns: "02 Mar 25 08:23:04 AM"
 */
export function formatDateTimeWithShortMonthYear(dateString) {
  if (!dateString) return null;

  return moment(dateString).format('DD MMM YY hh:mm:ss A');
}


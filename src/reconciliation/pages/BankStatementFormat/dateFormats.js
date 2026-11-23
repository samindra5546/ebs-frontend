/**
 * Date formats for a bank statement format's `dateFormats`.
 *
 * The backend is .NET, so these are .NET custom date format strings - the
 * letters are CASE-SENSITIVE (`dd`, not `DD`; `yyyy`, not `YYYY`; `mm` is
 * minutes, not the month), and every other character must appear in the file
 * exactly as written. The backend's own seed format is `dd-MMM-yyyy`.
 */

/** The common statement layouts, shown as "in the file -> type this". */
export const DATE_FORMAT_EXAMPLES = [
  { format: 'dd-MMM-yyyy', example: '21-Sep-2026' },
  { format: 'dd MMM yyyy', example: '21 Sep 2026' },
  { format: 'd MMM yyyy', example: '1 Sep 2026' },
  { format: 'dd-MMM-yy', example: '21-Sep-26' },
  { format: 'dd-MMM-yy HH:mm', example: '21-Sep-26 14:05' },
  { format: 'dd-MMM-yy hh:mm tt', example: '21-Sep-26 02:05 PM' },
  { format: 'dd-MMM-yyyy hh:mm tt', example: '21-Sep-26 02:05 PM' },
  { format: 'dd MMMM yyyy', example: '21 September 2026' },
  { format: 'dd-MM-yyyy', example: '21-09-2026' },
  { format: 'dd/MM/yyyy', example: '21/09/2026' },
  { format: 'dd.MM.yyyy', example: '21.09.2026' },
  { format: 'dd-MM-yy', example: '21-09-26' },
  { format: 'yyyy-MM-dd', example: '2026-09-21' },
  { format: 'MM/dd/yyyy', example: '09/21/2026' }
];

/** What each letter group means - the key printed beside the examples. */
export const DATE_FORMAT_CODES = [
  { code: 'dd', meaning: 'day, 2 digits (01-31)' },
  { code: 'd', meaning: 'day, 1-2 digits' },
  { code: 'MM', meaning: 'month number (01-12)' },
  { code: 'MMM', meaning: 'month name, short (Sep)' },
  { code: 'MMMM', meaning: 'month name, full (September)' },
  { code: 'yyyy', meaning: 'year (2026)' },
  { code: 'yy', meaning: 'year, 2 digits (26)' },
  { code: 'HH', meaning: 'hour, 24-hour (00-23)' },
  { code: 'hh', meaning: 'hour, 12-hour (01-12)' },
  { code: 'mm', meaning: 'minutes (00-59)' },
  { code: 'tt', meaning: 'AM / PM' }
];

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

/** Each format letter group as the text it reads. Longest first. */
const TOKENS = [
  ['yyyy', '\\d{4}'],
  ['yy', '\\d{2}'],
  ['MMMM', `(?:${MONTHS.join('|')})`],
  ['MMM', `(?:${MONTHS.map((m) => m.slice(0, 3)).join('|')})`],
  ['MM', '(?:0[1-9]|1[0-2])'],
  ['M', '(?:0?[1-9]|1[0-2])'],
  ['dd', '(?:0[1-9]|[12]\\d|3[01])'],
  ['d', '(?:0?[1-9]|[12]\\d|3[01])'],
  ['HH', '(?:[01]\\d|2[0-3])'],
  ['hh', '(?:0[1-9]|1[0-2])'],
  ['mm', '[0-5]\\d'],
  ['tt', '(?:AM|PM)']
];

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A .NET date format as a whole-string pattern. Month names match in any
 * case - .NET's parser does too (`21-SEP-2026` reads with `MMM`).
 */
const formatPattern = (format) => {
  let source = '';
  let rest = format;
  while (rest) {
    const token = TOKENS.find(([letters]) => rest.startsWith(letters));
    if (token) {
      source += token[1];
      rest = rest.slice(token[0].length);
    } else {
      source += escapeRegExp(rest[0]);
      rest = rest.slice(1);
    }
  }
  return new RegExp(`^${source}$`, 'i');
};

/**
 * The example formats that read the file's dates - those that read the most
 * of them, and at least half (a stray "Opening balance" in the date column
 * must not rule every format out). Both `dd` and `d` fit a file whose days
 * all have two digits, so both can come back.
 */
export const suggestDateFormats = (samples) => {
  const values = (samples ?? [])
    .filter((value) => typeof value === 'string' && value.trim())
    .map((value) => value.trim());
  if (!values.length) return [];

  const scored = DATE_FORMAT_EXAMPLES.map(({ format }) => {
    const pattern = formatPattern(format);
    return {
      format,
      score: values.filter((value) => pattern.test(value)).length
    };
  });
  const best = Math.max(...scored.map((item) => item.score));
  if (best === 0 || best < Math.ceil(values.length / 2)) return [];
  return scored
    .filter((item) => item.score === best)
    .map((item) => item.format);
};

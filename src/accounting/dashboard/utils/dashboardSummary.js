import {
  endOfMonth,
  format,
  startOfMonth,
  subDays,
  subMonths
} from 'date-fns';

// Dashboard API date format (MM-DD-YYYY).
const API_DATE_FORMAT = 'MM-dd-yyyy';
const toApiDate = (date) => format(date, API_DATE_FORMAT);

// Time-period options for the dashboard filter dropdown.
export const TIME_PERIODS = {
  CURRENT_MONTH: 'currentMonth',
  LAST_DAY: 'lastDay',
  LAST_7_DAYS: 'last7Days',
  LAST_MONTH: 'lastMonth',
  LAST_3_MONTHS: 'last3Months',
  CUSTOM: 'custom'
};

export const TIME_PERIOD_OPTIONS = [
  { label: 'Current Month', value: TIME_PERIODS.CURRENT_MONTH },
  { label: 'Last Day', value: TIME_PERIODS.LAST_DAY },
  { label: 'Last 7 Days', value: TIME_PERIODS.LAST_7_DAYS },
  { label: 'Last Month', value: TIME_PERIODS.LAST_MONTH },
  { label: 'Last 3 Months', value: TIME_PERIODS.LAST_3_MONTHS },
  { label: 'Custom', value: TIME_PERIODS.CUSTOM }
];

/**
 * Resolve a time-period key into { FromDate, ToDate } (MM-DD-YYYY).
 * Ranges are rolling and inclusive of today (except full-calendar Last Month).
 * For CUSTOM, pass the two picked dates (any Date-parseable value).
 */
export const getRangeForPeriod = (period, customFrom, customTo) => {
  const now = new Date();

  switch (period) {
    case TIME_PERIODS.LAST_DAY: {
      const yesterday = subDays(now, 1);
      return { FromDate: toApiDate(yesterday), ToDate: toApiDate(yesterday) };
    }
    case TIME_PERIODS.LAST_7_DAYS:
      return { FromDate: toApiDate(subDays(now, 6)), ToDate: toApiDate(now) };
    case TIME_PERIODS.LAST_MONTH: {
      const prevMonth = subMonths(now, 1);
      return {
        FromDate: toApiDate(startOfMonth(prevMonth)),
        ToDate: toApiDate(endOfMonth(prevMonth))
      };
    }
    case TIME_PERIODS.LAST_3_MONTHS:
      return { FromDate: toApiDate(subMonths(now, 3)), ToDate: toApiDate(now) };
    case TIME_PERIODS.CUSTOM:
      return {
        FromDate: customFrom ? toApiDate(new Date(customFrom)) : '',
        ToDate: customTo ? toApiDate(new Date(customTo)) : ''
      };
    case TIME_PERIODS.CURRENT_MONTH:
    default:
      return { FromDate: toApiDate(startOfMonth(now)), ToDate: toApiDate(now) };
  }
};

// Default period = current month (1st → today).
export const getCurrentMonthRange = () =>
  getRangeForPeriod(TIME_PERIODS.CURRENT_MONTH);

export const toNumber = (val) => {
  if (val == null || val === '') return 0;
  const n = Number(val);
  return Number.isNaN(n) ? 0 : n;
};

export const normalizeMetric = (metric) => {
  if (!metric) return null;
  const subInfo = metric.subInfo ?? {};
  return {
    value: toNumber(metric.value),
    subInfo: {
      ...subInfo,
      pct: subInfo.pct != null ? toNumber(subInfo.pct) : undefined,
      rows: Array.isArray(subInfo.rows)
        ? subInfo.rows.map((row) => ({ ...row, value: toNumber(row.value) }))
        : []
    }
  };
};

export const normalizeSummary = (data) => {
  if (!data) return null;
  return Object.keys(data).reduce((acc, key) => {
    acc[key] = normalizeMetric(data[key]);
    return acc;
  }, {});
};


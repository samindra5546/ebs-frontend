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


export const getLastNMonthsRange = (count) => {
  const now = new Date();
  return {
    FromDate: toApiDate(startOfMonth(subMonths(now, Math.max(count, 1) - 1))),
    ToDate: toApiDate(now)
  };
};

// Profit & Loss card dropdown — value = rolling window length in months.
export const PL_PERIOD_OPTIONS = [
  { label: 'This Month', value: 1 },
  { label: 'Last 3 Months', value: 3 },
  { label: 'Last 12 Months', value: 12 }
];

export const DEFAULT_PL_PERIOD = 1;

// Arrays and null are typeof 'object' too — this rejects both.
const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

export const toNumber = (val) => {
  if (val == null || val === '') return 0;
  const n = Number(val);
  // isFinite (not !isNaN) so '1e999' → Infinity doesn't reach the charts.
  return Number.isFinite(n) ? n : 0;
};

export const normalizeMetric = (metric) => {
  if (!isObj(metric)) return null;
  const subInfo = isObj(metric.subInfo) ? metric.subInfo : {};
  return {
    value: toNumber(metric.value),
    subInfo: {
      ...subInfo,
      // null, not undefined — so the card can hide the row instead of
      // rendering "undefined%" when the API omits pct.
      pct: subInfo.pct != null ? toNumber(subInfo.pct) : null,
      rows: Array.isArray(subInfo.rows)
        ? subInfo.rows.filter(isObj).map((row) => ({ ...row, value: toNumber(row.value) }))
        : []
    }
  };
};

export const normalizeSummary = (data) => {
  if (!isObj(data)) return null;
  const out = Object.keys(data).reduce((acc, key) => {
    const metric = normalizeMetric(data[key]);
    if (metric) acc[key] = metric;
    return acc;
  }, {});
  return Object.keys(out).length ? out : null;
};

/**
 * Flatten GetRevenueVSExpenseSummary into chart-ready parallel arrays.
 *
 * API shape — groups keyed by a numeric string, each holding two independent
 * series whose buckets are identified by `order` (1-based) + `month`:
 *   { "1": { revenue: [{ month, order, amount }], expenses: [...] } }
 *
 * The two series may not cover the same buckets, so buckets are unioned per
 * group (missing side → 0) and emitted in group-then-order sequence.
 *
 * @returns {{ categories: string[], revenue: number[], expenses: number[] }|null}
 */
export const normalizeRevenueVsExpense = (data) => {
  if (!isObj(data)) return null;

  const groupKeys = Object.keys(data).sort(
    (a, b) => toNumber(a) - toNumber(b) || a.localeCompare(b)
  );

  const categories = [];
  const revenue = [];
  const expenses = [];

  groupKeys.forEach((groupKey) => {
    const group = data[groupKey];
    if (!isObj(group)) return;
    const buckets = new Map();

    const collect = (points, seriesKey) => {
      (Array.isArray(points) ? points : []).forEach((point, index) => {
        // Skip junk entries — otherwise they become blank, zero-valued columns.
        if (!isObj(point)) return;
        const order = toNumber(point.order) || index + 1;
        const bucket = buckets.get(order) ?? { month: '', revenue: 0, expenses: 0 };
        bucket.month = bucket.month || point.month || '';
        bucket[seriesKey] = toNumber(point.amount);
        buckets.set(order, bucket);
      });
    };

    collect(group.revenue, 'revenue');
    collect(group.expenses, 'expenses');

    [...buckets.entries()]
      .sort(([a], [b]) => a - b)
      .forEach(([order, bucket]) => {
        // Never push an empty label — apexcharts renders a nameless tick.
        categories.push(bucket.month || `#${order}`);
        revenue.push(bucket.revenue);
        expenses.push(bucket.expenses);
      });
  });

  return categories.length ? { categories, revenue, expenses } : null;
};


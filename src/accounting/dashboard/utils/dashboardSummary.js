import { B_KEY, getActiveBranch } from '@/utilities/localStorage';
import formatTransaction from '@accounting/pages/reports/transactionHelper';
import { endOfMonth, format, startOfMonth, subDays, subMonths } from '@/shared/utils/dateFns';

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

export const PL_PERIOD_OPTIONS = [
  { label: 'This Month', value: 1 },
  { label: 'Last 3 Months', value: 3 },
  { label: 'Last 12 Months', value: 12 }
];

export const DEFAULT_PL_PERIOD = 1;

const DEFAULT_CURRENCY_CODE = 'BDT';

let cachedBranchRaw;
let cachedCurrency = DEFAULT_CURRENCY_CODE;

export const getCurrencyCode = () => {
  try {
    const raw = localStorage.getItem(B_KEY);
    if (raw !== cachedBranchRaw) {
      cachedBranchRaw = raw;
      cachedCurrency = getActiveBranch()?.currencyCode || DEFAULT_CURRENCY_CODE;
    }
    return cachedCurrency;
  } catch {
    return DEFAULT_CURRENCY_CODE;
  }
};

export const formatMoney = (val, currency = getCurrencyCode()) => {
  if (val == null) return '—';

  // Delegates to the app-wide amountFormatter rather than formatting here.
  // This used to be a bare `val.toLocaleString('en-BD')`, which pinned its own
  // locale and took toLocaleString's default 0-3 fraction digits - so dashboard
  // figures rendered as "1,234 BDT" / "1,234.567 BDT" while the rest of the app
  // showed "1,234.00" / "1,234.57", and changes to amountFormatter's locale
  // could never reach the dashboard at all.
  const { amount, transactionType } = formatTransaction(0, Number(val));
  return withDrCr(amount, transactionType, currency);
};

export const withDrCr = (amount, transactionType, currency) =>
  [amount, transactionType, currency || DEFAULT_CURRENCY_CODE]
    .filter(Boolean)
    .join(' ');

const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

const toNumber = (val) => {
  if (val == null || val === '') return 0;
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
};

const normalizeMetric = (metric) => {
  if (!isObj(metric)) return null;
  const subInfo = isObj(metric.subInfo) ? metric.subInfo : {};
  return {
    value: toNumber(metric.value),
    subInfo: {
      ...subInfo,
      pct: subInfo.pct != null ? toNumber(subInfo.pct) : null,
      rows: Array.isArray(subInfo.rows)
        ? subInfo.rows
            .filter(isObj)
            .map((row) => ({ ...row, value: toNumber(row.value) }))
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

// Used only when the API omits a slice colour.
const FALLBACK_SLICE_COLORS = [
  '#5956E9',
  '#FF6B6B',
  '#FFC542',
  '#3CD278',
  '#A78BFA'
];

/**
 * Shape GetExpenseBreakdown for the pie card.
 *
 * API shape:
 *   { period, currency, totalAmount,
 *     data: [{ accountCode, accountName, amount, color }] }
 *
 * Categories and colours are API-driven — no fixed client-side list — so any
 * number of expense accounts renders correctly.
 *
 * @returns {{ currency: string, total: number, rows: object[] }|null}
 */
export const normalizeExpenseBreakdown = (data) => {
  if (!isObj(data)) return null;

  const rows = (Array.isArray(data.data) ? data.data : [])
    .filter(isObj)
    .map((row, index) => ({
      key: `${row.accountCode ?? 'row'}-${index}`,
      label: row.accountName || row.accountCode || '—',
      amount: toNumber(row.amount),
      color:
        row.color || FALLBACK_SLICE_COLORS[index % FALLBACK_SLICE_COLORS.length]
    }));

  if (!rows.length) return null;

  return {
    currency: data.currency || '',
    total:
      data.totalAmount != null
        ? toNumber(data.totalAmount)
        : rows.reduce((sum, row) => sum + row.amount, 0),
    rows
  };
};

/**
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
        if (!isObj(point)) return;
        const order = toNumber(point.order) || index + 1;
        const bucket = buckets.get(order) ?? {
          month: '',
          revenue: 0,
          expenses: 0
        };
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
        categories.push(bucket.month || `#${order}`);
        revenue.push(bucket.revenue);
        expenses.push(bucket.expenses);
      });
  });

  return categories.length ? { categories, revenue, expenses } : null;
};

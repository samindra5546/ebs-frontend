import { format, startOfMonth } from 'date-fns';

export const getCurrentMonthRange = () => {
  const now = new Date();
  return {
    FromDate: format(startOfMonth(now), 'MM-dd-yyyy'),
    ToDate: format(now, 'MM-dd-yyyy')
  };
};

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


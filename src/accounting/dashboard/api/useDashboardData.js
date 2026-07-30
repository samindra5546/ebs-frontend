import { API } from '@accounting/api/endpoints';
import {
  getCurrentMonthRange,
  getLastNMonthsRange,
  normalizeExpenseBreakdown,
  normalizeRevenueVsExpense,
  normalizeSummary
} from '@accounting/dashboard/utils/dashboardSummary';
import useGET from '@accounting/hooks/use-get.hook';

const STALE_MS = 10 * 60 * 1000;
const CACHE_OPTIONS = { staleTime: STALE_MS, cacheTime: STALE_MS };

const useRangeQuery = (endpoint, months) => {
  const { FromDate, ToDate } = getLastNMonthsRange(months);
  return useGET(endpoint, { FromDate, ToDate }, true, false, CACHE_OPTIONS);
};

/**
 * Metric cards. Driven by the page-level Dashboard Filters panel.
 * @param {{ FromDate?: string, ToDate?: string, DimensionItem?: string|null }} [filters]
 *   Defaults to the current month when omitted.
 */
export const useDashboardSummary = (filters) => {
  const range =
    filters?.FromDate && filters?.ToDate ? filters : getCurrentMonthRange();
  const dimensionItem = filters?.DimensionItem ?? null;

  const { data, isFetching, isError, refetch } = useGET(
    API.DashboardFinancialSummary,
    {
      FromDate: range.FromDate,
      ToDate: range.ToDate,
      ...(dimensionItem ? { DimensionItem: dimensionItem } : {})
    },
    true,
    false,
    CACHE_OPTIONS
  );

  return {
    summary: normalizeSummary(data?.data),
    isLoading: isFetching,
    isError,
    refetch
  };
};

/**
 * Revenue vs Expenses trend (line).
 * @param {number} months - rolling window from the card's dropdown (3/6/12).
 */
export const useRevenueExpensesTrend = (months) => {
  const { data, isFetching, isError } = useRangeQuery(
    API.DashboardRevenueVsExpense,
    months
  );

  return {
    trend: normalizeRevenueVsExpense(data?.data),
    isLoading: isFetching,
    isError
  };
};

/**
 * Profit & Loss summary (list).
 * @param {number} months - rolling window from the card's dropdown (1/3/12).
 */
export const useProfitLoss = (months) => {
  const { data, isFetching, isError } = useRangeQuery(
    API.DashboardProfitAndLoss,
    months
  );

  return {
    profitLoss: normalizeSummary(data?.data),
    isLoading: isFetching,
    isError
  };
};

/**
 * Expense breakdown (pie).
 * @param {number} months - rolling window from the card's dropdown (1/3/12).
 */
export const useExpenseBreakdown = (months) => {
  const { data, isFetching, isError } = useRangeQuery(
    API.DashboardExpenseBreakdown,
    months
  );

  return {
    breakdown: normalizeExpenseBreakdown(data?.data),
    isLoading: isFetching,
    isError
  };
};

import { useEffect, useState } from 'react';
import useGET from '@accounting/hooks/use-get.hook';
import { API } from '@accounting/api/endpoints';
import {
  getCurrentMonthRange,
  getLastNMonthsRange,
  normalizeExpenseBreakdown,
  normalizeRevenueVsExpense,
  normalizeSummary
} from '@accounting/dashboard/utils/dashboardSummary';

const SIMULATE_LOADING_MS = 0;

const FINANCIAL_SUMMARY_STALE_MS = 10 * 60 * 1000;

const useSimulatedLoading = () => {
  const [active, setActive] = useState(SIMULATE_LOADING_MS > 0);

  useEffect(() => {
    if (!SIMULATE_LOADING_MS) return;
    const t = setTimeout(() => setActive(false), SIMULATE_LOADING_MS);
    return () => clearTimeout(t);
  }, []);
  return active;
};

/**
 * @param {{ FromDate?: string, ToDate?: string, DimensionItem?: string|null }} [filters]
 *   Date range + dimension DimensionItem. Defaults to the current month when omitted.
 */
export const useDashboardSummary = (filters) => {
  const range =
    filters?.FromDate && filters?.ToDate ? filters : getCurrentMonthRange();
  const dimensionItem = filters?.DimensionItem ?? null;

  const params = {
    FromDate: range.FromDate,
    ToDate: range.ToDate,
    ...(dimensionItem ? { DimensionItem: dimensionItem } : {})
  };

  const { data, isFetching, isError, refetch } = useGET(
    API.DashboardFinancialSummary,
    params,
    true,
    false,
    {
      staleTime: FINANCIAL_SUMMARY_STALE_MS,
      cacheTime: FINANCIAL_SUMMARY_STALE_MS
    }
  );
  const simLoading = useSimulatedLoading();
  return {
    summary: normalizeSummary(data?.data),
    isLoading: isFetching || simLoading,
    isError,
    refetch
  };
};

/**
 * Revenue vs Expenses trend.
 * @param {number} months - rolling window from the card's own dropdown (3/6/12).
 */
export const useRevenueExpensesTrend = (months) => {
  const range = getLastNMonthsRange(months);

  const { data, isFetching, isError } = useGET(
    API.DashboardRevenueVsExpense,
    { FromDate: range.FromDate, ToDate: range.ToDate },
    true,
    false,
    {
      staleTime: FINANCIAL_SUMMARY_STALE_MS,
      cacheTime: FINANCIAL_SUMMARY_STALE_MS
    }
  );
  const simLoading = useSimulatedLoading();
  return {
    trend: normalizeRevenueVsExpense(data?.data),
    isLoading: isFetching || simLoading,
    isError
  };
};

/**
 * Profit & Loss summary.
 * @param {number} months - rolling window from the card's own dropdown (1/3/12).
 */
export const useProfitLoss = (months) => {
  const range = getLastNMonthsRange(months);

  const { data, isFetching, isError } = useGET(
    API.DashboardProfitAndLoss,
    { FromDate: range.FromDate, ToDate: range.ToDate },
    true,
    false,
    {
      staleTime: FINANCIAL_SUMMARY_STALE_MS,
      cacheTime: FINANCIAL_SUMMARY_STALE_MS
    }
  );
  const simLoading = useSimulatedLoading();
  return {
    profitLoss: normalizeSummary(data?.data),
    isLoading: isFetching || simLoading,
    isError
  };
};

/**
 * Expense breakdown (pie).
 * @param {number} months - rolling window from the card's own dropdown (1/3/12).
 */
export const useExpenseBreakdown = (months) => {
  const range = getLastNMonthsRange(months);

  const { data, isFetching, isError } = useGET(
    API.DashboardExpenseBreakdown,
    { FromDate: range.FromDate, ToDate: range.ToDate },
    true,
    false,
    {
      staleTime: FINANCIAL_SUMMARY_STALE_MS,
      cacheTime: FINANCIAL_SUMMARY_STALE_MS
    }
  );
  const simLoading = useSimulatedLoading();
  return {
    breakdown: normalizeExpenseBreakdown(data?.data),
    isLoading: isFetching || simLoading,
    isError
  };
};

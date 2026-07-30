import { useEffect, useState } from 'react';
import useGET from '@accounting/hooks/use-get.hook';
import { API } from '@accounting/api/endpoints';
import {
  getCurrentMonthRange,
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

export const useRevenueExpensesTrend = (period) => {
  const { data, isFetching, isError } = useGET(
    API.DashboardTrend,
    { period },
    false
  );
  const simLoading = useSimulatedLoading();
  return {
    trend: data?.data ?? null,
    isLoading: isFetching || simLoading,
    isError
  };
};

export const useProfitLoss = (period) => {
  const { data, isFetching, isError } = useGET(
    API.DashboardProfitLoss,
    { period },
    false
  );
  const simLoading = useSimulatedLoading();
  return {
    profitLoss: data?.data ?? null,
    isLoading: isFetching || simLoading,
    isError
  };
};

export const useExpenseBreakdown = (period) => {
  const { data, isFetching, isError } = useGET(
    API.DashboardExpense,
    { period },
    false
  );
  const simLoading = useSimulatedLoading();
  return {
    breakdown: data?.data ?? null,
    isLoading: isFetching || simLoading,
    isError
  };
};

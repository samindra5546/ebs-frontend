import { useEffect, useState } from 'react';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import {
  getCurrentMonthRange,
  normalizeSummary
} from '../utils/dashboardSummary';

// DEV: set to ms > 0 to preview skeleton loaders; set to 0 once backend is ready
const SIMULATE_LOADING_MS = 0;

// Cache the financial summary for 10 minutes — no refetch within that window.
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
 * @param {{ FromDate?: string, ToDate?: string, MetaData?: string|null }} [filters]
 *   Date range + dimension MetaData. Defaults to the current month when omitted.
 */
export const useDashboardSummary = (filters) => {
  const range =
    filters?.FromDate && filters?.ToDate ? filters : getCurrentMonthRange();
  const metaData = filters?.MetaData ?? null;

  // Omit MetaData entirely when empty — the backend 500s on an empty string.
  const params = {
    FromDate: range.FromDate,
    ToDate: range.ToDate,
    ...(metaData ? { MetaData: metaData } : {})
  };

  const { data, isFetching, isError, refetch } = useGET(
    API.DashboardFinancialSummary,
    params,
    true,
    false,
    { staleTime: FINANCIAL_SUMMARY_STALE_MS, cacheTime: FINANCIAL_SUMMARY_STALE_MS }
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

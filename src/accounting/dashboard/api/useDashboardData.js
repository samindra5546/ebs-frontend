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

export const useDashboardSummary = () => {
  const { data, isFetching, isError } = useGET(
    API.DashboardFinancialSummary,
    getCurrentMonthRange(),
    true,
    false,
    { staleTime: FINANCIAL_SUMMARY_STALE_MS, cacheTime: FINANCIAL_SUMMARY_STALE_MS }
  );
  const simLoading = useSimulatedLoading();
  return {
    summary: normalizeSummary(data?.data),
    isLoading: isFetching || simLoading,
    isError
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

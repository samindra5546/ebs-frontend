// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- other modules ---
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';

// --- local ---
import revenueAxiosInstance from '../Utils/revenueAxiosInstance';

/**
 * GET on the revenue service.
 *
 * `queryOptions` is an optional passthrough to `useQuery` (e.g.
 * `staleTime: Infinity` for a table that should serve from cache when
 * switching back to it). Keep it a plain spread rather than growing named
 * flags.
 *
 * `isFetching` is returned alongside `isLoading` deliberately: with
 * `condition = false` and nothing cached, React Query keeps `isLoading` true
 * forever because the query never runs, so a gated fetch renders a permanent
 * skeleton. `isFetching` is false while disabled - see
 * .claude/memory/dashboard-api-integration.md.
 */
const useGET = (apiEndpoint, queryParams, condition, queryOptions) => {
  const queryKey = [apiEndpoint, queryParams];
  const params = queryParams;

  const fetchApiData = async () => {
    try {
      const response = await revenueAxiosInstance.get(apiEndpoint, {
        params
      });
      return response.data;
    } catch (error) {
      if (error?.response?.status === 403) {
        errorMessageHandler(error);
      }
      // Preserve the backend's message so consumers can show it to the user.
      const failure = new Error(
        error?.response?.data?.message || 'Error fetching data from API'
      );
      // Keep the whole error body too, for callers (e.g. an action endpoint)
      // whose failure response still carries per-step results.
      failure.body = error?.response?.data;
      throw failure;
    }
  };

  const { data, isLoading, isFetching, isError, error, isSuccess, refetch } =
    useQuery({
      queryKey,
      queryFn: fetchApiData,
      enabled: condition ?? true,
      refetchOnWindowFocus: false,
      // Spread LAST so a caller can override the two defaults above as well.
      ...queryOptions
    });

  return {
    data,
    isSuccess,
    isLoading,
    isFetching,
    isError,
    error,
    refetch
  };
};

export default useGET;

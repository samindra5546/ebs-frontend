// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- other modules ---
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';

// --- local ---
import reconciliationAxiosInstance from '../Utils/reconciliationAxiosInstance';

/**
 * GET on the reconciliation service.
 *
 * `queryOptions` is an optional passthrough to `useQuery` - it exists for the
 * bucket tables on OTA Reconciliation, which need `staleTime: Infinity` so
 * switching back to an already-loaded tab serves from cache instead of
 * refetching. Keep it a plain spread rather than growing named flags.
 *
 * `isFetching` is returned alongside `isLoading` deliberately: with
 * `condition = false` and nothing cached, React Query keeps `isLoading` true
 * forever because the query never runs, so a gated fetch renders a permanent
 * skeleton. `isFetching` is false while disabled - see
 * .claude/memory/dashboard-api-integration.md. The asset module's copy of this
 * hook predates that fix and lacks it.
 */
const useGET = (apiEndpoint, queryParams, condition, queryOptions) => {
  const queryKey = [apiEndpoint, queryParams];
  const params = queryParams;

  const fetchApiData = async () => {
    try {
      const response = await reconciliationAxiosInstance.get(apiEndpoint, {
        params
      });
      return response.data;
    } catch (error) {
      if (error?.response?.status === 403) {
        errorMessageHandler(error);
      }
      // Preserve the backend's message so consumers can show it to the user.
      throw new Error(
        error?.response?.data?.message || 'Error fetching data from API'
      );
    }
  };

  const { data, isLoading, isFetching, isError, error, isSuccess, refetch } =
    useQuery({
      queryKey,
      queryFn: fetchApiData,
      enabled: condition ?? true,
      refetchOnWindowFocus: false,
      // Spread LAST so a caller can override the two defaults above as well.
      // Nothing else passes it, so every existing call site is unchanged.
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

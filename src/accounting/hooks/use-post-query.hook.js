import { useQuery } from '@tanstack/react-query';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';
import errorMessageHandler from './errorMessageHandler';

/**
 * A LIST QUERY the backend happens to expose as POST.
 *
 * Deliberately `useQuery`, not `usePost`. The verb is a transport detail; what
 * matters is that this is read-only data that has to (re)fetch on its own when
 * the page, page size or filter changes, expose `refetch` for a delete/refresh
 * to call, and be gated by a permission flag. `usePost` is a MUTATION - it
 * fires only when invoked, so every consumer would have to hand-roll an effect,
 * its own `data`/`isLoading` state and its own refetch, which is exactly the
 * drift this hook exists to avoid.
 *
 * Signature and return shape mirror `use-get.hook.js` exactly, so moving an
 * endpoint from GET to POST is a one-line swap at the call site - only the
 * second argument changes meaning, from query string to request BODY.
 *
 * The query key carries the body, so a changed filter or page is a new key and
 * refetches; React Query hashes keys structurally, so rebuilding the body
 * object each render does not by itself trigger a fetch.
 */
const usePostQuery = (
  apiEndpoint,
  body,
  condition,
  noCache = false,
  options = {}
) => {
  const queryKey = [apiEndpoint, body];

  const fetchApiData = async () => {
    try {
      const response = await accountingAxiosInstance.post(apiEndpoint, body);
      return response.data;
    } catch (error) {
      if (error?.response?.status === 403) {
        errorMessageHandler(error);
      }
      // Preserve the backend's message so consumers can show it to the user
      throw new Error(
        error?.response?.data?.message || 'Error fetching data from API'
      );
    }
  };

  const { data, isLoading, isFetching, isError, error, isSuccess, refetch } =
    useQuery(queryKey, fetchApiData, {
      enabled: condition ?? true,
      refetchOnWindowFocus: false,
      cacheTime: noCache ? 0 : (options.cacheTime ?? undefined),
      staleTime: noCache ? 0 : (options.staleTime ?? undefined)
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

export default usePostQuery;

import { useQuery } from '@tanstack/react-query';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';
import errorMessageHandler from './errorMessageHandler';

/**
 * Builds the GET hook for one backend. The default export is accounting's;
 * another module that talks to its own base URL (purchase inventory) builds
 * its copy from here, so both share one implementation and cannot drift.
 */
export const createUseGET = (axiosInstance) => {
  const useGET = (
    apiEndpoint,
    queryParams,
    condition,
    noCache = false,
    options = {}
  ) => {
    // Define a unique query key based on the endpoint and query parameters
    const queryKey = [apiEndpoint, queryParams];
    const params = queryParams;

    // Define your API fetching function
    const fetchApiData = async () => {
      try {
        const response = await axiosInstance.get(apiEndpoint, {
          params
        });
        return response.data;
      } catch (error) {
        // console.log('===////////>', error?.response?.status);

        if (error?.response?.status === 403) {
          errorMessageHandler(error);
        }
        // Preserve the backend's message so consumers can show it to the user
        throw new Error(
          error?.response?.data?.message || 'Error fetching data from API'
        );
      }
    };

    // Use the useQuery hook from React Query to handle the API call and caching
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

  return useGET;
};

const useGET = createUseGET(accountingAxiosInstance);

export default useGET;

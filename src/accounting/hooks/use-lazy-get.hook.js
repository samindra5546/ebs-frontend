import { useQuery } from '@tanstack/react-query';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';

/**
 * Builds the lazy GET hook for one backend - see createUseGET in
 * use-get.hook.js. The default export is accounting's.
 */
export const createUseLazyGet = (axiosInstance) => {
  const useLazyGet = (apiEndpoint, id) => {
    // Define a unique query key based on the endpoint and ID
    const queryKey = [apiEndpoint, id];

    // Define your API fetching function
    const fetchApiData = async () => {
      try {
        const response = await axiosInstance.get(apiEndpoint);
        return response.data;
      } catch (error) {
        throw new Error('Error fetching data from API');
      }
    };

    // Use the useQuery hook from React Query
    const { data, isLoading, isError, error, refetch } = useQuery(
      queryKey,
      fetchApiData,
      {
        enabled: !!id // Only enable the query if an ID is provided
      }
    );

    return {
      data,
      isLoading,
      isError,
      error,
      refetch
    };
  };

  return useLazyGet;
};

const useLazyGet = createUseLazyGet(accountingAxiosInstance);

export default useLazyGet;

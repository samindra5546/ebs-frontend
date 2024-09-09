import { useQuery } from '@tanstack/react-query';
import requisitionAPI from '../helpers/requisitionAPI';
import errorMessageHandler from '../../accounting/hooks/errorMessageHandler';

const useGET = ({ apiEndpoint, queryParams, isEnable, noCache = false }) => {
  // Define a unique query key based on the endpoint and query parameters
  const queryKey = [apiEndpoint, queryParams];
  const params = queryParams;

  // Define your API fetching function
  const fetchApiData = async () => {
    try {
      const response = await requisitionAPI.get(apiEndpoint, {
        params
      });
      return response.data;
    } catch (error) {
      if (error?.response?.status === 403) {
        errorMessageHandler(error);
      }

      throw new Error('Error fetching data from API');
    }
  };

  // Use the useQuery hook from React Query to handle the API call and caching
  const { data, isLoading, isError, error, isSuccess, refetch } = useQuery(
    queryKey,
    fetchApiData,
    {
      enabled: isEnable ?? true,
      refetchOnWindowFocus: false,
      cacheTime: noCache ? 0 : undefined,
      staleTime: noCache ? 0 : undefined
    }
  );

  return {
    data,
    isSuccess,
    isLoading,
    isError,
    error,
    refetch
  };
};

export default useGET;


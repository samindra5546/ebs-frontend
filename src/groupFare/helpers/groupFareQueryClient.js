import { QueryClient } from '@tanstack/react-query';
import { ON_PRODUCTION } from '../../constants/envVariables';
import groupFareAPI from './groupFareAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await groupFareAPI(`${queryKey[0]}`, { signal });
  return data;
};

const groupFareQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnMount: true,
      refetchOnWindowFocus: ON_PRODUCTION,
      refetchOnReconnect: ON_PRODUCTION,
      queryFn: defaultQueryFn
    }
  }
});

export default groupFareQueryClient;

import { QueryClient } from '@tanstack/react-query';
import groupFareAPI from './groupFareAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await groupFareAPI(`${queryKey[0]}`, { signal });
  return data;
};

const groupFareQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      cacheTime: 0,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      queryFn: defaultQueryFn
    }
  }
});

export default groupFareQueryClient;

import { QueryClient } from '@tanstack/react-query';
import flightAPI from './flightAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await flightAPI(`${queryKey[0]}`, { signal });
  return data;
};

const flightQueryClient = new QueryClient({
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

export default flightQueryClient;

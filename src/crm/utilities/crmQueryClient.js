import { QueryClient } from '@tanstack/react-query';
import crmAPI from './crmAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await crmAPI(`${queryKey[0]}`, { signal });
  return data;
};

const crmQueryClient = new QueryClient({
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

export default crmQueryClient;

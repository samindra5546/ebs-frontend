import { QueryClient } from '@tanstack/react-query';
import codAPI from './codAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await codAPI(`${queryKey[0]}`, { signal });
  return data;
};

const codQueryClient = new QueryClient({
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

export default codQueryClient;

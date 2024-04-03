import { QueryClient } from '@tanstack/react-query';
import securityAPI from './securityAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await securityAPI(`${queryKey[0]}`, { signal });
  return data;
};

const securityQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      queryFn: defaultQueryFn
    }
  }
});

export default securityQueryClient;

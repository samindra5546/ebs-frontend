import { QueryClient } from '@tanstack/react-query';
import insuranceAPI from './insuranceAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await insuranceAPI(`${queryKey[0]}`, { signal });
  return data;
};

const insuranceQueryClient = new QueryClient({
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

export default insuranceQueryClient;

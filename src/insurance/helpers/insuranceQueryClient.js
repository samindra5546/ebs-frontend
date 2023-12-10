import { QueryClient } from '@tanstack/react-query';
import { ON_PRODUCTION } from '../../constants/envVariables';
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
      refetchOnWindowFocus: ON_PRODUCTION,
      refetchOnReconnect: ON_PRODUCTION,
      queryFn: defaultQueryFn
    }
  }
});

export default insuranceQueryClient;

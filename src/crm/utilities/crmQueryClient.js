import { QueryClient } from '@tanstack/react-query';
import { ON_PRODUCTION } from '../../constants/envVariables';
import crmAPI from './crmAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await crmAPI(`${queryKey[0]}`, { signal });
  return data;
};

const crmQueryClient = new QueryClient({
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

export default crmQueryClient;

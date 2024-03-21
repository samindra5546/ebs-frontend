import { QueryClient } from '@tanstack/react-query';
import { ON_PRODUCTION } from '../../constants/envVariables';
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
      refetchOnWindowFocus: ON_PRODUCTION,
      refetchOnReconnect: ON_PRODUCTION,
      queryFn: defaultQueryFn
    }
  }
});

export default securityQueryClient;

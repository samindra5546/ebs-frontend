import { QueryClient } from '@tanstack/react-query';
import { ON_PRODUCTION } from '../../constants/envVariables';
import codAPI from './codAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await codAPI(`${queryKey[0]}`, { signal });
  return data;
};

const codQueryClient = new QueryClient({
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

export default codQueryClient;

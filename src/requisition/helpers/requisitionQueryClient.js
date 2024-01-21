import { QueryClient } from '@tanstack/react-query';
import { ON_PRODUCTION } from '../../constants/envVariables';
import requisitionAPI from './requisitionAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await requisitionAPI(`${queryKey[0]}`, { signal });
  return data;
};

const requisitionQueryClient = new QueryClient({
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

export default requisitionQueryClient;

import { QueryClient } from '@tanstack/react-query';
import { ON_PRODUCTION } from '../../constants/envVariables';
import greetingsAPI from './greetingsAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await greetingsAPI(`${queryKey[0]}`, { signal });
  return data;
};

const greetingsQueryClient = new QueryClient({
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

export default greetingsQueryClient;

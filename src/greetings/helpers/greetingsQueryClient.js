import { QueryClient } from '@tanstack/react-query';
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
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      queryFn: defaultQueryFn
    }
  }
});

export default greetingsQueryClient;

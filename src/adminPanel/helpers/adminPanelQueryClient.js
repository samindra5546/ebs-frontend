import { QueryClient } from '@tanstack/react-query';
import adminPanelAPI from './adminPanelAPI';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await adminPanelAPI(`${queryKey[0]}`, { signal });
  return data;
};

const adminPanelQueryClient = new QueryClient({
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

export default adminPanelQueryClient;

import { QueryClient } from '@tanstack/react-query';
import { ON_PRODUCTION } from '../../constants/envVariables';
import assetManagementAxiosInstance from './assetManagementAxiosInstance';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await assetManagementAxiosInstance(`${queryKey[0]}`, {
    signal
  });
  return data;
};

const assetManagementQueryClient = new QueryClient({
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

export default assetManagementQueryClient;


import { QueryClient } from '@tanstack/react-query';
import CRM_API from './CRM_API_CONFIG';
import { ON_PRODUCTION } from '../../../constants/envVariables';

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await CRM_API(`${queryKey[0]}`, { signal });
  return data;
};

const CRMQueryClient = new QueryClient({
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

export default CRMQueryClient;

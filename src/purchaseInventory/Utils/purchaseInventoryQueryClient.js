// --- third-party packages ---
import { QueryClient } from '@tanstack/react-query';

// --- other modules ---
import { ON_PRODUCTION } from '@/constants/envVariables';

// --- local ---
import purchaseInventoryAxiosInstance from './purchaseInventoryAxiosInstance';

// A bare useQuery([url]) under PurchaseInventoryOutlet hits the purchase
// inventory base URL. The module's hooks pass their own fetchers, so this
// default only covers that case. Options match accountingQueryClient's.
const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await purchaseInventoryAxiosInstance(`${queryKey[0]}`, {
    signal
  });
  return data;
};

const purchaseInventoryQueryClient = new QueryClient({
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

export default purchaseInventoryQueryClient;

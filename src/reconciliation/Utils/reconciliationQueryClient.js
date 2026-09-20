// --- third-party packages ---
import { QueryClient } from '@tanstack/react-query';

// --- other modules ---
import { ON_PRODUCTION } from '@/constants/envVariables';

// --- local ---
import reconciliationAxiosInstance from './reconciliationAxiosInstance';

/**
 * The module's own React Query client, provided by ReconciliationOutlet.
 *
 * Isolated from accounting's so a reconciliation query key can never collide
 * with an accounting one, and `refetchOnMount` can differ per module.
 */
const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await reconciliationAxiosInstance(`${queryKey[0]}`, {
    signal
  });
  return data;
};

const reconciliationQueryClient = new QueryClient({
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

export default reconciliationQueryClient;

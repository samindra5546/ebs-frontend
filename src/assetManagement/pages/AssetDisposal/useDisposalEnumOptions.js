// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- @assetManagement module ---
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';

// --- local ---
import { toEnumOptions } from './AssetDisposal.config';

const useDisposalEnumOptions = (endpoint, enabled = true) => {
  const { data } = useQuery({
    queryKey: [endpoint, 'asset-disposal-enum'],
    queryFn: async () => {
      const response = await assetManagementAxiosInstance.get(endpoint);
      return toEnumOptions(response?.data?.data ?? []);
    },
    enabled,
    staleTime: Infinity,
    refetchOnWindowFocus: false
  });

  return data ?? [];
};

export default useDisposalEnumOptions;

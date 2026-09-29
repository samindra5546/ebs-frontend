// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';

// `type` is one of MAINTENANCE_DROPDOWN_TYPE; each type is its own cache entry.
const useMaintenanceEnumOptions = (type, enabled = true) => {
  const { data } = useQuery({
    queryKey: [API.ASSET_MAINTENANCE_DROPDOWN, type],
    queryFn: async () => {
      const response = await assetManagementAxiosInstance.get(
        API.ASSET_MAINTENANCE_DROPDOWN,
        { params: { Type: type } }
      );
      return response?.data?.data ?? [];
    },
    enabled: enabled && Boolean(type),
    staleTime: Infinity,
    refetchOnWindowFocus: false
  });

  return data ?? [];
};

export default useMaintenanceEnumOptions;

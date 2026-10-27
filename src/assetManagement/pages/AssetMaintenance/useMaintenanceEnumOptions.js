// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';

// --- local ---
import { toEnumOptions } from '../AssetDisposal/AssetDisposal.config';
import { MAINTENANCE_DROPDOWN_TYPE } from './AssetMaintenance.config';

// Only these two enums have an endpoint now; any other type resolves to [].
const ENDPOINT_BY_TYPE = {
  [MAINTENANCE_DROPDOWN_TYPE.MAINTENANCE_TYPE]:
    API.ASSET_MAINTENANCE_TYPE_DROPDOWN,
  [MAINTENANCE_DROPDOWN_TYPE.WORK_ORDER_STATUS]:
    API.ASSET_MAINTENANCE_WORK_ORDER_STATUS_DROPDOWN
};

const useMaintenanceEnumOptions = (type, enabled = true) => {
  const endpoint = ENDPOINT_BY_TYPE[type];

  const { data } = useQuery({
    queryKey: [endpoint],
    queryFn: async () => {
      const response = await assetManagementAxiosInstance.get(endpoint);
      return toEnumOptions(response?.data?.data ?? []);
    },
    enabled: enabled && Boolean(endpoint),
    staleTime: Infinity,
    refetchOnWindowFocus: false
  });

  return data ?? [];
};

export default useMaintenanceEnumOptions;

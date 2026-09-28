// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';

const fetchStatusOptions = async () => {
  const response = await assetManagementAxiosInstance.get(
    API.ASSET_ALLOCATION_STATUS_DROPDOWN
  );
  return response?.data?.data ?? [];
};

const useAllocationStatusOptions = (enabled = true) => {
  const { data } = useQuery({
    queryKey: [API.ASSET_ALLOCATION_STATUS_DROPDOWN, 'allocation-status'],
    queryFn: fetchStatusOptions,
    enabled,
    staleTime: Infinity,
    refetchOnWindowFocus: false
  });

  return data ?? [];
};

export default useAllocationStatusOptions;

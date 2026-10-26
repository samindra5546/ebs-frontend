// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';

// --- other modules ---
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';

const NO_ROWS = [];

const useAssetTreeDetails = ({ assetGroupId, assetName }, enabled = true) => {
  const { data, isFetching, refetch } = useQuery({
    queryKey: [API.ASSET_LIST_TREE_DETAILS, assetGroupId, assetName],
    queryFn: async () => {
      try {
        const response = await assetManagementAxiosInstance.post(
          API.ASSET_LIST_TREE_DETAILS,
          { assetGroupId, assetName }
        );
        return response?.data?.data ?? NO_ROWS;
      } catch (error) {
        errorMessageHandler(error);
        throw error;
      }
    },
    enabled: enabled && Boolean(assetGroupId) && Boolean(assetName),
    retry: false,
    refetchOnWindowFocus: false
  });

  return { rows: data ?? NO_ROWS, isLoading: isFetching, refetch };
};

export default useAssetTreeDetails;

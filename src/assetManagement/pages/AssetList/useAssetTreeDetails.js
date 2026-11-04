// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';

// --- other modules ---
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';

const NO_ROWS = [];

// The response is the usual paged envelope: `data` holds `{ totalRecords,
// totalPages, ..., data: [rows] }`. Paging goes in the query string, the
// group / name selection in the body.
const useAssetTreeDetails = (
  { assetGroupId, assetName },
  { page = 1, size = 20 } = {},
  enabled = true
) => {
  const { data, isFetching, refetch } = useQuery({
    queryKey: [
      API.ASSET_LIST_TREE_DETAILS,
      assetGroupId,
      assetName,
      page,
      size
    ],
    keepPreviousData: true,
    queryFn: async () => {
      try {
        const response = await assetManagementAxiosInstance.post(
          API.ASSET_LIST_TREE_DETAILS,
          // A group with no asset names is looked up by group alone.
          { assetGroupId, ...(assetName && { assetName }) },
          { params: { PageNumber: page, PageSize: size } }
        );
        return response?.data?.data ?? null;
      } catch (error) {
        errorMessageHandler(error);
        throw error;
      }
    },
    enabled: enabled && Boolean(assetGroupId),
    retry: false,
    refetchOnWindowFocus: false
  });

  return {
    rows: data?.data ?? NO_ROWS,
    totalPages: data?.totalPages,
    totalRecords: data?.totalRecords,
    isLoading: isFetching,
    refetch
  };
};

export default useAssetTreeDetails;

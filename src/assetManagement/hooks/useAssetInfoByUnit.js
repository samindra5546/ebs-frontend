// --- third-party packages ---
import { useMemo } from 'react';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';

export const normalizeAssetInfo = (info) => {
  if (!info || typeof info !== 'object') return null;
  return {
    ...info,
    assetId: info.assetId ?? '',
    assetName: info.assetName ?? info.allocatedAssetName ?? '',
    assetCode: info.assetCode ?? info.registeredAssetCode ?? '',
    location: info.location ?? '',
    allocations: info.allocationId ? [info] : []
  };
};

const useAssetInfoByUnit = (assetRegistrationDetailId, condition = true) => {
  const isEnabled = Boolean(assetRegistrationDetailId) && condition;
  const { data, isLoading, isSuccess } = useGET(
    `${API.ASSET_INFO_BY_REGISTRATION_DETAIL}/${assetRegistrationDetailId}`,
    null,
    isEnabled
  );
  const assetInfo = useMemo(
    () => (isEnabled ? normalizeAssetInfo(data?.data) : null),
    [data, isEnabled]
  );
  return {
    assetInfo,
    isLoading: isEnabled && isLoading,
    isLoaded: isEnabled && isSuccess
  };
};

export default useAssetInfoByUnit;

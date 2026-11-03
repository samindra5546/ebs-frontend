// --- third-party packages ---
import { useMemo } from 'react';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';

const useAssetNameUnitOptions = ({
  assetGroupId,
  assetName,
  mapUnits,
  enabled = true
}) => {
  const { data: assetNameRes, isLoading: assetNameQueryLoading } = useGET(
    API.ASSET_REGISTRATION_ASSET_NAME_DROPDOWN,
    { assetGroupId, isEffective: true },
    Boolean(assetGroupId) && enabled
  );
  const assetNameOptions = useMemo(
    () =>
      (assetNameRes?.data ?? [])
        .filter(Boolean)
        .map((name) => ({ id: name, name })),
    [assetNameRes]
  );

  const hasAssetName = Boolean(assetGroupId) && Boolean(assetName);
  const { data: unitRes, isLoading: unitQueryLoading } = useGET(
    API.DISPOSABLE_ASSET_UNIT_DROPDOWN,
    { assetGroupId, assetName },
    hasAssetName && enabled
  );
  const unitOptions = useMemo(
    () =>
      mapUnits(unitRes?.data ?? []).map((option) => ({
        ...option,
        assetName: option?.assetName || assetName
      })),
    [unitRes, assetName, mapUnits]
  );

  return {
    assetNameOptions,
    assetNameLoading: Boolean(assetGroupId) && assetNameQueryLoading,
    unitOptions,
    unitLoading: hasAssetName && unitQueryLoading,
    hasAssetName
  };
};

export default useAssetNameUnitOptions;

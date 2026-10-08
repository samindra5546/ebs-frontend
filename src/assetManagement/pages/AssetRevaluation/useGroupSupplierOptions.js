// --- third-party packages ---
import { useMemo } from 'react';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';

// --- local ---
import { toSupplierOptions } from '../AssetMaintenance/AssetMaintenance.config';

const useGroupSupplierOptions = (
  assetGroupId,
  { condition = true, needsSupplier = true } = {}
) => {
  const hasGroup = Boolean(assetGroupId) && condition;

  const { data: groupRes, isSuccess: groupLoaded } = useGET(
    `${API.ASSET_GROUP_GET}/${assetGroupId}`,
    null,
    hasGroup
  );
  const reconGlId = hasGroup ? (groupRes?.data?.payableGLId ?? '') : '';

  const isSupplierEnabled = Boolean(reconGlId) && needsSupplier;
  const { data: supplierRes, isLoading: supplierQueryLoading } = useGET(
    API.SUPPLIER_DROPDOWN,
    { reconGlId, hasReconGL: true, active: true },
    isSupplierEnabled
  );
  const supplierOptions = useMemo(
    () => (isSupplierEnabled ? toSupplierOptions(supplierRes?.data) : []),
    [supplierRes, isSupplierEnabled]
  );
  const isLoading =
    (hasGroup && !groupLoaded) || (isSupplierEnabled && supplierQueryLoading);

  const getPlaceholder = () => {
    if (!assetGroupId) return 'Select asset group first';
    if (isLoading) return 'Loading...';
    if (!reconGlId) return 'No Payable GL set on this asset group';
    return 'Search supplier';
  };

  return {
    reconGlId,
    supplierOptions,
    isLoading,
    placeholder: getPlaceholder()
  };
};

export default useGroupSupplierOptions;

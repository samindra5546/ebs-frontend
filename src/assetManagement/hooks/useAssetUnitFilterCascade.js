// --- third-party packages ---
import { useMemo, useState } from 'react';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useAssetInfoByUnit from '@assetManagement/hooks/useAssetInfoByUnit';
import {
  toRegistrationOptions,
  toUnitOptions
} from '@assetManagement/pages/AssetDisposal/AssetDisposal.config';

export const CASCADE_FIELDS = {
  GROUP: 'AssetGroupId',
  REGISTRATION: 'AssetRegistrationId',
  UNIT: 'AssetRegistrationDetailId'
};

const useAssetUnitFilterCascade = (
  condition = true,
  registrationEndpoint = API.DISPOSABLE_ASSET_REGISTRATION_DROPDOWN
) => {
  const [assetGroupId, setAssetGroupId] = useState('');
  const [registrationId, setRegistrationId] = useState('');
  const [unitId, setUnitId] = useState('');

  const { data: registrationRes, isLoading: registrationQueryLoading } = useGET(
    registrationEndpoint,
    { assetGroupId },
    Boolean(assetGroupId) && condition
  );
  const registrationOptions = useMemo(
    () => toRegistrationOptions(registrationRes?.data),
    [registrationRes]
  );

  const { data: unitRes, isLoading: unitQueryLoading } = useGET(
    API.DISPOSABLE_ASSET_UNIT_DROPDOWN,
    { assetRegistrationId: registrationId },
    Boolean(registrationId) && condition
  );
  const unitOptions = useMemo(() => toUnitOptions(unitRes?.data), [unitRes]);

  const { assetInfo, isLoading: assetInfoLoading } = useAssetInfoByUnit(
    unitId,
    condition
  );

  const handleCascadeSelect = (name, data) => {
    const id = data?.id ?? '';
    if (name === CASCADE_FIELDS.GROUP) {
      setAssetGroupId(id);
      setRegistrationId('');
      setUnitId('');
    }
    if (name === CASCADE_FIELDS.REGISTRATION) {
      setRegistrationId(id);
      setUnitId('');
    }
    if (name === CASCADE_FIELDS.UNIT) setUnitId(id);
  };

  const toReportParams = (values = {}) => {
    const rest = Object.fromEntries(
      Object.entries(values).filter(
        ([key]) =>
          key !== CASCADE_FIELDS.REGISTRATION && key !== CASCADE_FIELDS.UNIT
      )
    );
    if (!unitId || !assetInfo) return rest;
    return {
      ...rest,
      ...(assetInfo.assetId ? { AssetId: assetInfo.assetId } : {}),
      ...(assetInfo.assetName ? { AssetName: assetInfo.assetName } : {})
    };
  };

  return {
    hasAssetGroup: Boolean(assetGroupId),
    hasRegistration: Boolean(registrationId),
    registrationOptions,
    registrationLoading: Boolean(assetGroupId) && registrationQueryLoading,
    unitOptions,
    unitLoading: Boolean(registrationId) && unitQueryLoading,
    assetInfo: unitId ? assetInfo : null,
    assetInfoLoading,
    handleCascadeSelect,
    toReportParams
  };
};

export default useAssetUnitFilterCascade;

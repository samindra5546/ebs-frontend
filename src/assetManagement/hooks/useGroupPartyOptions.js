// --- third-party packages ---
import { useMemo } from 'react';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { toCustomerOptions } from '@assetManagement/pages/AssetDisposal/AssetDisposal.config';
import { toSupplierOptions } from '@assetManagement/pages/AssetMaintenance/AssetMaintenance.config';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import useAccountingGET from '@accounting/hooks/use-get.hook';

export const GROUP_PARTY = {
  SUPPLIER: 'supplier',
  CUSTOMER: 'customer'
};

const PARTY_CONFIG = {
  [GROUP_PARTY.SUPPLIER]: {
    glKey: 'payableGLId',
    glName: 'Payable',
    endpoint: API.SUPPLIER_DROPDOWN,
    useFetch: useGET,
    toOptions: toSupplierOptions
  },
  [GROUP_PARTY.CUSTOMER]: {
    glKey: 'receivableAccId',
    glName: 'Receivable',
    endpoint: ACCOUNTING_API.CUSTOMER_DD,
    useFetch: useAccountingGET,
    toOptions: toCustomerOptions
  }
};

const useGroupPartyOptions = (
  party,
  assetGroupId,
  { groupEnabled = true, partyEnabled = true } = {}
) => {
  const { glKey, glName, endpoint, useFetch, toOptions } = PARTY_CONFIG[party];

  const isGroupEnabled = Boolean(assetGroupId) && groupEnabled;
  const { data: groupRes, isLoading: groupLoading } = useGET(
    `${API.ASSET_GROUP_GET}/${assetGroupId}`,
    null,
    isGroupEnabled
  );
  const reconGlId = isGroupEnabled ? (groupRes?.data?.[glKey] ?? '') : '';

  const isPartyEnabled = Boolean(reconGlId) && partyEnabled;
  const { data: partyRes, isLoading: partyLoading } = useFetch(
    endpoint,
    { reconGlId, hasReconGL: true, active: true },
    isPartyEnabled
  );

  const options = useMemo(
    () => (isPartyEnabled ? toOptions(partyRes?.data) : []),
    [partyRes, isPartyEnabled, toOptions]
  );

  const isLoading =
    (isGroupEnabled && groupLoading) || (isPartyEnabled && partyLoading);

  let placeholder = `Search ${party}`;
  if (!assetGroupId) placeholder = 'Select asset group first';
  else if (isLoading) placeholder = 'Loading...';
  else if (!reconGlId) placeholder = `No ${glName} GL set on this asset group`;

  return { reconGlId, options, isLoading, placeholder };
};

export default useGroupPartyOptions;

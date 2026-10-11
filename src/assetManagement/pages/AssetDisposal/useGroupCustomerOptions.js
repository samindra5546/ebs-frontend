// --- third-party packages ---
import { useMemo } from 'react';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import useAccountingGET from '@accounting/hooks/use-get.hook';

// --- local ---
import { toCustomerOptions } from './AssetDisposal.config';

const useGroupCustomerOptions = (assetGroupId, enabled = true) => {
  const isGroupEnabled = Boolean(assetGroupId) && enabled;

  const { data: groupRes, isLoading: groupLoading } = useGET(
    `${API.ASSET_GROUP_GET}/${assetGroupId}`,
    null,
    isGroupEnabled
  );
  const reconGlId = isGroupEnabled ? groupRes?.data?.receivableAccId : null;

  const { data: customerRes, isLoading: customerLoading } = useAccountingGET(
    ACCOUNTING_API.CUSTOMER_DD,
    { reconGlId, hasReconGL: true, active: true },
    Boolean(reconGlId)
  );

  const customerOptions = useMemo(
    () => (reconGlId ? toCustomerOptions(customerRes?.data) : []),
    [customerRes, reconGlId]
  );

  const isLoading =
    (isGroupEnabled && groupLoading) || (Boolean(reconGlId) && customerLoading);

  let placeholder = 'Search customer';
  if (!assetGroupId) placeholder = 'Select asset group first';
  else if (isLoading) placeholder = 'Loading...';
  else if (!reconGlId) placeholder = 'No Receivable GL set on this asset group';

  return { customerOptions, isLoading, placeholder };
};

export default useGroupCustomerOptions;

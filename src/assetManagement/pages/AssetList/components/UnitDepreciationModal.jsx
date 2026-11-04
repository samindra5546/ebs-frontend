// --- third-party packages ---
import React from 'react';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { nameWithCode } from '@assetManagement/Utils/assetCommon';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';

// --- local ---
import { formatAmountOrDash } from '../../AssetRevaluation/AssetRevaluation.config';

// GetByUnit answers this unit's depreciation schedule rows. Accept a bare
// array, the usual paged envelope (`{ data: [...] }`) or a single record.
const toRows = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return payload && typeof payload === 'object' ? [payload] : [];
};

const textOrDash = (value) => value || '-';

const amountColumn = (label, key) => ({
  label,
  key,
  className: 'text-end',
  render: (value) => formatAmountOrDash(value)
});

const headings = [
  { label: 'Period', key: 'periodLabel', render: textOrDash },
  { label: 'Run Code', key: 'assetDepreciationCode', render: textOrDash },
  { label: 'Financial Year', key: 'financialYearName', render: textOrDash },
  { label: 'Voucher No', key: 'voucherDocumentNumber', render: textOrDash },
  {
    label: 'Rate (%)',
    key: 'depreciationRate',
    className: 'text-end',
    render: (value) => formatAmountOrDash(value)
  },
  amountColumn('Opening Acc. Dep.', 'openingAccumulatedDepreciation'),
  amountColumn('Opening Book Value', 'openingBookValue'),
  amountColumn('Depreciation Base', 'depreciationBase'),
  {
    label: 'Depreciation',
    key: 'depreciationAmount',
    className: 'text-end',
    render: (value) => (
      <span className="fw-semibold">{formatAmountOrDash(value)}</span>
    )
  },
  amountColumn('Closing Acc. Dep.', 'closingAccumulatedDepreciation'),
  amountColumn('Closing Book Value', 'closingBookValue')
];

const UnitDepreciationModal = ({ unit, onClose }) => {
  const unitId = unit?.assetRegistrationDetailId ?? unit?.id;

  const { data, isLoading } = useGET(
    `${API.DEPRECIATION_SCHEDULER_GET_BY_UNIT}/${unitId}`,
    null,
    Boolean(unitId)
  );

  return (
    <CommonModal
      show={Boolean(unit)}
      onClose={onClose}
      size="xl"
      dialogClassName="modal-widest"
      showCloseButton
      closeOnEscape
      title={`Asset Depreciation — ${
        nameWithCode(unit?.assetName, unit?.unitCode) || unit?.unitCode || ''
      }`}>
      <CommonTable
        headings={headings}
        data={{ data: toRows(data?.data) }}
        isLoading={isLoading}
        page={0}
        size={0}
      />
    </CommonModal>
  );
};

export default UnitDepreciationModal;

// --- third-party packages ---
import React from 'react';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { nameWithCode } from '@assetManagement/Utils/assetCommon';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';

// --- local ---
import {
  enumLabel,
  formatAmountOrDash
} from '../../AssetRevaluation/AssetRevaluation.config';
import useRevaluationEnumOptions from '../../AssetRevaluation/useRevaluationEnumOptions';

// GetByUnit answers a list of this unit's revaluations. Accept a bare array,
// the usual paged envelope (`{ data: [...] }`) or a single record.
const toRows = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.units)) return payload.units;
  return payload && typeof payload === 'object' ? [payload] : [];
};

const UnitRevaluationModal = ({ unit, onClose }) => {
  const unitId = unit?.assetRegistrationDetailId ?? unit?.id;

  const typeOptions = useRevaluationEnumOptions(
    API.ASSET_REVALUATION_TYPE_DROPDOWN,
    Boolean(unitId)
  );
  const basisOptions = useRevaluationEnumOptions(
    API.ASSET_VALUATION_BASIS_DROPDOWN,
    Boolean(unitId)
  );

  const { data, isLoading } = useGET(
    `${API.ASSET_REVALUATION_GET_BY_UNIT}/${unitId}`,
    null,
    Boolean(unitId)
  );
  const rows = toRows(data?.data);

  const headings = [
    {
      label: 'Revaluation Date',
      key: 'revaluationDate',
      render: (value) => dateFormatter(value) || '-'
    },
    {
      label: 'Voucher No',
      key: 'voucherDocumentNumber',
      render: (value) => value || '-'
    },
    {
      label: 'Supplier',
      key: 'supplierName',
      render: (value, row) => nameWithCode(value, row?.supplierCode) || '-'
    },
    {
      label: 'Revaluation Type',
      key: 'revaluationType',
      render: (value, row) =>
        enumLabel(typeOptions, value, row?.revaluationTypeName)
    },
    {
      label: 'Basis',
      key: 'valuationBasis',
      render: (value, row) =>
        enumLabel(basisOptions, value, row?.valuationBasisName)
    },
    {
      label: 'Amount',
      key: 'revaluationAmount',
      className: 'text-end',
      render: (value) => formatAmountOrDash(value)
    },
    {
      label: 'Cost Before',
      key: 'totalCostBefore',
      className: 'text-end',
      render: (value) => formatAmountOrDash(value)
    },
    {
      label: 'Cost After',
      key: 'totalCostAfter',
      className: 'text-end',
      render: (value) => formatAmountOrDash(value)
    },
    {
      label: 'Book Value Before',
      key: 'writtenDownValueBefore',
      className: 'text-end',
      render: (value) => formatAmountOrDash(value)
    },
    {
      label: 'Reason',
      key: 'revaluationReason',
      style: { whiteSpace: 'normal', minWidth: '10rem' },
      render: (value) => value || '-'
    }
  ];

  return (
    <CommonModal
      show={Boolean(unit)}
      onClose={onClose}
      size="xl"
      dialogClassName="modal-widest"
      showCloseButton
      closeOnEscape
      title={`Asset Revaluation — ${
        nameWithCode(unit?.assetName, unit?.unitCode) || unit?.unitCode || ''
      }`}>
      <CommonTable
        headings={headings}
        data={{ data: rows }}
        isLoading={isLoading}
        page={0}
        size={0}
      />
    </CommonModal>
  );
};

export default UnitRevaluationModal;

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
import { getEnumName } from '../../AssetDisposal/AssetDisposal.config';
import { MAINTENANCE_DROPDOWN_TYPE } from '../../AssetMaintenance/AssetMaintenance.config';
import useMaintenanceEnumOptions from '../../AssetMaintenance/useMaintenanceEnumOptions';
import { formatAmountOrDash } from '../../AssetRevaluation/AssetRevaluation.config';

// GetByUnit answers this unit's maintenance records. Accept a bare array, the
// usual paged envelope (`{ data: [...] }`) or a single record.
const toRows = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return payload && typeof payload === 'object' ? [payload] : [];
};

const textOrDash = (value) => value || '-';

const UnitMaintenanceModal = ({ unit, onClose }) => {
  const unitId = unit?.assetRegistrationDetailId ?? unit?.id;

  const typeOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.MAINTENANCE_TYPE,
    Boolean(unitId)
  );

  const { data, isLoading } = useGET(
    `${API.ASSET_MAINTENANCE_GET_BY_UNIT}/${unitId}`,
    null,
    Boolean(unitId)
  );
  const rows = toRows(data?.data);

  const headings = [
    {
      label: 'Maintenance Date',
      key: 'maintenanceDate',
      render: (value) => dateFormatter(value) || '-'
    },
    {
      label: 'Voucher No',
      key: 'voucherDocumentNumber',
      render: textOrDash
    },
    {
      label: 'Type',
      key: 'maintenanceType',
      render: (value, row) =>
        row?.maintenanceTypeName || getEnumName(typeOptions, value) || '-'
    },
    {
      label: 'Supplier',
      key: 'supplierName',
      render: (value, row) => nameWithCode(value, row?.supplierCode) || '-'
    },
    {
      label: 'Technician',
      key: 'technicianName',
      render: textOrDash
    },
    {
      label: 'Actual Cost',
      key: 'actualCost',
      className: 'text-end',
      render: (value) => formatAmountOrDash(value)
    },
    {
      label: 'Spare Parts Cost',
      key: 'sparePartsCost',
      className: 'text-end',
      render: (value) => formatAmountOrDash(value)
    },
    {
      label: 'Total',
      key: 'totalMaintenanceCost',
      className: 'text-end',
      render: (value) => formatAmountOrDash(value)
    },
    {
      label: 'Completion Date',
      key: 'completionDate',
      render: (value) => dateFormatter(value) || '-'
    },
    {
      label: 'Maintenance Reason',
      key: 'maintenanceReason',
      style: { whiteSpace: 'normal', minWidth: '10rem' },
      render: textOrDash
    },
    {
      label: 'Issue Reported',
      key: 'issueReported',
      style: { whiteSpace: 'normal', minWidth: '10rem' },
      render: textOrDash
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
      title={`Asset Maintenance — ${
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

export default UnitMaintenanceModal;

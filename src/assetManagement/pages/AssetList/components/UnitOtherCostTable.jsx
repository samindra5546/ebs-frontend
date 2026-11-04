// --- third-party packages ---
import React from 'react';
// import { BsEye } from 'react-icons/bs';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { nameWithCode } from '@assetManagement/Utils/assetCommon';

// --- other modules ---
// import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import CommonTable from '@accounting/components/common/CommonTable';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import { formatAmountOrDash } from '../../AssetRevaluation/AssetRevaluation.config';

// GetByUnit answers this unit's other-cost entries. Accept a bare array, the
// usual paged envelope (`{ data: [...] }`) or a single record.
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
  {
    label: 'Transaction Date',
    key: 'transDate',
    render: (value) => formatDate(value) || '-'
  },
  { label: 'Voucher No', key: 'voucherDocumentNumber', render: textOrDash },
  amountColumn('Installation', 'installationCost'),
  amountColumn('Carrying', 'carryingCost'),
  amountColumn('Other', 'otherCost'),
  {
    label: 'Total',
    key: 'totalCost',
    className: 'text-end',
    render: (value) => (
      <span className="fw-semibold">{formatAmountOrDash(value)}</span>
    )
  },
  { label: 'Location', key: 'location', render: textOrDash },
  {
    label: 'Remarks',
    key: 'remarks',
    style: { whiteSpace: 'normal', minWidth: '10rem' },
    render: (value) => value?.trim() || '-'
  }
];

// // Placeholder: the button is shown, the details page is not wired yet.
// const actionIcons = [
//   {
//     icon: <BsEye color="white" size={16} />,
//     handler: () => {},
//     bgColor: 'btn-primary',
//     tooltip: 'View Details',
//     componentCode: AccountingComponentCode.View,
//     isShow: () => true
//   }
// ];

const UnitOtherCostTable = ({ unit }) => {
  const unitId = unit?.assetRegistrationDetailId ?? unit?.id;

  const { data, isLoading } = useGET(
    `${API.ASSET_OTHER_COST_GET_BY_UNIT}/${unitId}`,
    null,
    Boolean(unitId)
  );

  return (
    <CommonTable
      headings={headings}
      // actionIcons={actionIcons}
      // actionHeading="Operation Details"
      data={{ data: toRows(data?.data) }}
      isLoading={isLoading}
      page={0}
      size={0}
    />
  );
};

export default UnitOtherCostTable;

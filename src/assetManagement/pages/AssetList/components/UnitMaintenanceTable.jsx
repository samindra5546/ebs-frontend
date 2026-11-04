// --- third-party packages ---
import React, { useEffect, useRef } from 'react';
import { BsEye } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { nameWithCode } from '@assetManagement/Utils/assetCommon';

// --- other modules ---
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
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

const UnitMaintenanceTable = ({ unit }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightedId = location.state?.highlightedId ?? null;
  const wrapperRef = useRef(null);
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
  // Key each row by its maintenance record so the highlight can find it.
  const rows = toRows(data?.data).map((row) => ({
    ...row,
    id: row?.assetMaintenanceId ?? row?.id
  }));

  // Remember which record was opened on this history entry, so Back from the
  // details page lands here with that row highlighted.
  const handleView = (row) => {
    navigate(location.pathname, {
      replace: true,
      state: { ...location.state, highlightedId: row.id }
    });
    navigate('/asset-maintenance/details', {
      state: { data: { id: row.id }, mode: 'view' }
    });
  };

  // Back from the details page: scroll to the opened row and blink it yellow.
  // Applied to the cells too, since cell backgrounds would otherwise hide the
  // row's own animation.
  useEffect(() => {
    if (!highlightedId) return undefined;
    const index = rows.findIndex((row) => row.id === highlightedId);
    if (index === -1) return undefined;

    let cleanup;
    const timer = setTimeout(() => {
      const row = wrapperRef.current?.querySelector(
        `tr[data-row-index="${index}"]`
      );
      if (!row) return;
      const targets = [row, ...row.querySelectorAll('td')];
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targets.forEach((el) => el.classList.add('blink-highlight'));
      const removeTimer = setTimeout(
        () => targets.forEach((el) => el.classList.remove('blink-highlight')),
        10500
      );
      cleanup = () => clearTimeout(removeTimer);
    }, 300);

    return () => {
      clearTimeout(timer);
      cleanup?.();
    };
  }, [highlightedId, rows.length]);

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View Details',
      componentCode: AccountingComponentCode.View,
      isShow: (row) => Boolean(row?.id)
    }
  ];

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
    <div ref={wrapperRef}>
      <CommonTable
        headings={headings}
        actionIcons={actionIcons}
        actionHeading="Operation Details"
        data={{ data: rows }}
        isLoading={isLoading}
        page={0}
        size={0}
      />
    </div>
  );
};

export default UnitMaintenanceTable;

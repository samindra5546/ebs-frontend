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

const UnitRevaluationTable = ({ unit }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightedId = location.state?.highlightedId ?? null;
  const wrapperRef = useRef(null);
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
  // CommonTable highlights by `id`, so key each row by its revaluation.
  const rows = toRows(data?.data).map((row) => ({
    ...row,
    id: row?.assetRevaluationId ?? row?.id
  }));

  // Remember which revaluation was opened on this history entry, so Back
  // from the details page lands here with that row highlighted.
  const handleView = (row) => {
    navigate(location.pathname, {
      replace: true,
      state: { ...location.state, highlightedId: row.id }
    });
    navigate('/asset-revaluation/details', {
      state: { data: { id: row.id }, mode: 'view' }
    });
  };

  // Back from the details page: scroll to the opened row and blink it yellow
  // (same `blink-highlight` the other lists use). Applied to the cells too,
  // since cell backgrounds would otherwise hide the row's own animation.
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

export default UnitRevaluationTable;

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

const UnitDepreciationTable = ({ unit }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightedId = location.state?.highlightedId ?? null;
  const wrapperRef = useRef(null);
  const unitId = unit?.assetRegistrationDetailId ?? unit?.id;

  const { data, isLoading } = useGET(
    `${API.DEPRECIATION_SCHEDULER_GET_BY_UNIT}/${unitId}`,
    null,
    Boolean(unitId)
  );
  // CommonTable highlights by `id`, so key each row by its depreciation run
  // (the id GetById takes).
  const rows = toRows(data?.data).map((row) => ({
    ...row,
    id: row?.assetDepreciationId ?? row?.id
  }));

  // Remember which run was opened on this history entry, so Back from the
  // details page lands here with that row highlighted.
  const handleView = (row) => {
    navigate(location.pathname, {
      replace: true,
      state: { ...location.state, highlightedId: row.id }
    });
    navigate('/depreciation-amortization/details', {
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

export default UnitDepreciationTable;

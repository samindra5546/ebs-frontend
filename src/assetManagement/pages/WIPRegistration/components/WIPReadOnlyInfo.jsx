// --- third-party packages ---
import React from 'react';

// --- other modules ---
import CommonTable from '@accounting/components/common/CommonTable';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import {
  NEUTRAL_TONE,
  StatusPill,
  nameWithCode
} from '../../AssetMaintenance/AssetMaintenance.config';
import {
  formatAmount,
  sumBreakdowns,
  wipTypeLabel
} from '../WIPRegistration.config';

const COMPLETED_TONE = { rgb: '31, 157, 99', text: '#1f9d63' };
const IN_PROGRESS_TONE = { rgb: '47, 125, 225', text: '#2f7de1' };

const hasValue = (value) => value === 0 || Boolean(value);

const PropRow = ({ label, value }) => (
  <div className="row py-2 border-bottom align-items-center mx-0">
    <div className="col-5 ps-0 text-muted">{label}</div>
    <div className="col-7 pe-0 fw-semibold text-break">
      {hasValue(value) ? value : '-'}
    </div>
  </div>
);

export const WIPStatusPill = ({ isCompleted }) => {
  if (isCompleted !== true && isCompleted !== false) {
    return <StatusPill tone={NEUTRAL_TONE}>-</StatusPill>;
  }
  return (
    <StatusPill tone={isCompleted ? COMPLETED_TONE : IN_PROGRESS_TONE}>
      {isCompleted ? 'Completed' : 'In Progress'}
    </StatusPill>
  );
};

export const WIPInfoPanel = ({ info = {} }) => (
  <>
    <div
      className="rounded border p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-3"
      style={{ background: 'var(--table-row-muted-bg)' }}>
      <div>
        <h4 className="mb-1">{info?.wipName || '-'}</h4>
        <span className="text-muted">{info?.wipaCode || '-'}</span>
      </div>
      <div className="d-flex align-items-center gap-4">
        <div className="text-end">
          <div className="text-muted small">Total Cost</div>
          <div className="fw-bold fs-4">{formatAmount(info?.totalCost)}</div>
        </div>
        <WIPStatusPill isCompleted={info?.isCompleted} />
      </div>
    </div>

    <div className="row mb-3">
      <div className="col-lg-6">
        <PropRow label="Serial / Model No" value={info?.serialOrModelNo} />
        <PropRow
          label="WIP Type"
          value={info?.wipTypeName || wipTypeLabel(info?.wipType)}
        />
        <PropRow
          label="Asset Group"
          value={nameWithCode(info?.assetGroupName, info?.assetGroupCode)}
        />
        <PropRow label="Start Date" value={formatDate(info?.startDate)} />
      </div>
      <div className="col-lg-6">
        <PropRow label="Created By" value={info?.createdByName} />
        <PropRow label="Created Date" value={formatDate(info?.createdDate)} />
        <PropRow
          label="Cost Lines"
          value={String(info?.breakdowns?.length ?? 0)}
        />
      </div>
    </div>
  </>
);

const breakdownHeadings = [
  {
    label: 'Cost Description',
    key: 'costDescription',
    render: (value) => value || '-'
  },
  {
    label: 'Supplier',
    key: 'supplierName',
    render: (value, item) => nameWithCode(value, item?.supplierCode) || '-'
  },
  {
    label: 'Remarks',
    key: 'remarks',
    render: (value) => (
      <div style={{ whiteSpace: 'normal', minWidth: '12rem' }}>
        {value?.trim() || '-'}
      </div>
    )
  },
  {
    label: 'Amount',
    key: 'amount',
    className: 'text-end',
    render: (value) => formatAmount(value)
  }
];

export const ExistingBreakdownTable = ({ breakdowns = [] }) => (
  <CommonTable
    headings={breakdownHeadings}
    data={breakdowns}
    isLoading={false}
    page={1}
    size={breakdowns.length || 1}
    disablePagination>
    {breakdowns.length > 0 && (
      <tr
        className="fw-bold"
        style={{ background: 'var(--table-row-muted-bg)' }}>
        <td colSpan={4} className="text-end">
          Total
        </td>
        <td className="text-end text-nowrap">
          {formatAmount(sumBreakdowns(breakdowns))}
        </td>
      </tr>
    )}
  </CommonTable>
);

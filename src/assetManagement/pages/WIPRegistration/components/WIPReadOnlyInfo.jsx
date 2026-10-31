// --- third-party packages ---
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsChevronDown, BsChevronRight } from 'react-icons/bs';

// --- other modules ---
import { format, isValid } from '@/shared/utils/dateFns';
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
  toAmount,
  wipTypeLabel
} from '../WIPRegistration.config';

const COMPLETED_TONE = { rgb: '31, 157, 99', text: '#1f9d63' };
const IN_PROGRESS_TONE = { rgb: '47, 125, 225', text: '#2f7de1' };

const hasValue = (value) => value === 0 || Boolean(value);

const formatDateTime = (value) => {
  const date = value ? new Date(value) : null;
  return date && isValid(date) ? format(date, 'yyyy-MM-dd hh:mm a') : '';
};

export const getCostAdditions = (info = {}) => {
  if (Array.isArray(info?.costAdditions)) return info.costAdditions;
  const breakdowns = info?.breakdowns ?? [];
  return breakdowns.length ? [{ breakdowns }] : [];
};

export const countBreakdowns = (costAdditions = []) =>
  costAdditions.reduce(
    (sum, addition) => sum + (addition?.breakdowns?.length ?? 0),
    0
  );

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
          label="Cost Additions"
          value={String(
            info?.numberOfCostAdditions ?? getCostAdditions(info).length
          )}
        />
      </div>
    </div>
  </>
);

const TABLE_COLUMN_COUNT = 8;

const addedCostOf = (addition) =>
  hasValue(addition?.addedCost)
    ? addition.addedCost
    : sumBreakdowns(addition?.breakdowns);

const CostAdditionRows = ({ addition, index, isCollapsed, onToggle }) => {
  const breakdowns = addition?.breakdowns ?? [];
  const voucherNo =
    addition?.voucherDocumentNumber || addition?.transactionMasterNo;
  const wipsInBatch = Number(addition?.totalWIPNumber) || 0;
  const remarks = addition?.remarks?.trim();

  return (
    <>
      <tr className="fw-semibold">
        <td className="text-center align-middle">
          {breakdowns.length > 0 && (
            <button
              type="button"
              aria-label={isCollapsed ? 'Expand' : 'Collapse'}
              onClick={onToggle}
              style={{
                cursor: 'pointer',
                border: 'none',
                background: 'none'
              }}>
              {isCollapsed ? <BsChevronRight /> : <BsChevronDown />}
            </button>
          )}
        </td>
        <td className="text-center align-middle">{index + 1}</td>
        <td className="align-middle text-nowrap">
          {formatDateTime(addition?.entryDate) || '-'}
        </td>
        <td className="align-middle">
          <div className="text-nowrap">{voucherNo || '-'}</div>
          {remarks && (
            <div className="small text-muted fw-normal">{remarks}</div>
          )}
        </td>
        <td className="align-middle">{addition?.createdByName || '-'}</td>
        <td className="text-end align-middle">
          {hasValue(addition?.costBefore)
            ? formatAmount(addition.costBefore)
            : '-'}
        </td>
        <td className="text-end align-middle">
          <div>{formatAmount(addedCostOf(addition))}</div>
          <div className="small text-muted fw-normal text-nowrap">
            {breakdowns.length} line{breakdowns.length === 1 ? '' : 's'}
            {wipsInBatch > 1 &&
              ` · batch of ${wipsInBatch} WIPs (${formatAmount(addition?.batchTotalCost)})`}
          </div>
        </td>
        <td className="text-end align-middle">
          {hasValue(addition?.costAfter)
            ? formatAmount(addition.costAfter)
            : '-'}
        </td>
      </tr>
      {!isCollapsed &&
        breakdowns.map((line, lineIndex) => (
          <tr key={line?.id ?? lineIndex}>
            <td></td>
            <td className="text-center align-middle text-muted small">
              {index + 1}.{lineIndex + 1}
            </td>
            <td
              colSpan={3}
              className="align-middle"
              style={{ paddingLeft: '2.25rem' }}>
              <div>{line?.costDescription || '-'}</div>
              <div className="small text-muted">
                Supplier:{' '}
                {nameWithCode(line?.supplierName, line?.supplierCode) || '-'}
              </div>
            </td>
            <td></td>
            <td className="text-end align-middle">
              {formatAmount(line?.amount)}
            </td>
            <td></td>
          </tr>
        ))}
    </>
  );
};

export const CostAdditionHistory = ({ costAdditions = [] }) => {
  const [collapsedKeys, setCollapsedKeys] = useState({});

  const keyOf = (addition, index) => addition?.wipCostId ?? index;
  const toggle = (key) =>
    setCollapsedKeys((prev) => ({ ...prev, [key]: !prev[key] }));

  const totalAdded = costAdditions.reduce(
    (sum, addition) => sum + toAmount(addedCostOf(addition)),
    0
  );

  return (
    <div className="table-responsive mb-3">
      <Table bordered hover className="mb-0">
        <thead className="thead-primary">
          <tr>
            <th style={{ width: '2.5rem' }}></th>
            <th style={{ width: '3.5rem' }} className="text-center">
              SL
            </th>
            <th>Entry Date</th>
            <th>Voucher No</th>
            <th>Cost Added By</th>
            <th className="text-end">Cost Before</th>
            <th className="text-end">Added Cost</th>
            <th className="text-end">Cost After</th>
          </tr>
        </thead>
        <tbody>
          {costAdditions.length === 0 && (
            <tr>
              <td
                colSpan={TABLE_COLUMN_COUNT}
                className="text-center text-muted py-4">
                No cost has been added yet.
              </td>
            </tr>
          )}
          {costAdditions.map((addition, index) => {
            const key = keyOf(addition, index);
            return (
              <CostAdditionRows
                key={key}
                addition={addition}
                index={index}
                isCollapsed={Boolean(collapsedKeys[key])}
                onToggle={() => toggle(key)}
              />
            );
          })}
          {costAdditions.length > 0 && (
            <tr
              className="fw-bold"
              style={{ background: 'var(--table-row-muted-bg)' }}>
              <td colSpan={6} className="text-end">
                Total
              </td>
              <td className="text-end text-nowrap">
                {formatAmount(totalAdded)}
              </td>
              <td></td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
};

// --- third-party packages ---
import React from 'react';

// --- @assetManagement module ---
import ASSET_TYPE_OPTIONS from '@assetManagement/Utils/asset_type';

// --- other modules ---
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  normalizePreviewVouchers,
  toIsoOrNull
} from '../AssetDisposal/AssetDisposal.config';
import {
  NEUTRAL_TONE,
  StatusPill,
  nameWithCode
} from '../AssetMaintenance/AssetMaintenance.config';

const COMPLETED_TONE = { rgb: '31, 157, 99', text: '#1f9d63' };
const IN_PROGRESS_TONE = { rgb: '47, 125, 225', text: '#2f7de1' };

export const COMPLETION_OPTIONS = [
  { name: 'Completed', code: true },
  { name: 'In Progress', code: false }
];

export const toAmount = (value) => {
  if (value === '' || value === null || value === undefined) return 0;
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

export const formatAmount = (value) => amountFormatter(toAmount(value));

export const wipTypeLabel = (value) =>
  ASSET_TYPE_OPTIONS.find((option) => String(option.value) === String(value))
    ?.label ?? '';

export const sumBreakdowns = (breakdowns = []) =>
  (breakdowns ?? []).reduce((sum, line) => sum + toAmount(line?.amount), 0);

export const toWipOptions = (items = []) =>
  (items ?? []).map((item) => ({
    ...item,
    label: nameWithCode(item?.wipName, item?.wipaCode) || item?.id,
    value: item?.id
  }));

let rowKeySeed = 0;
const nextRowKey = () => {
  rowKeySeed += 1;
  return `wip-new-${Date.now()}-${rowKeySeed}`;
};

export const buildExistingWipRow = (option, wipType) => ({
  rowKey: option?.value,
  wipRegistrationId: option?.value,
  wipaCode: option?.wipaCode ?? '',
  wipName: option?.wipName ?? '',
  serialOrModelNo: option?.serialOrModelNo ?? '',
  wipType: option?.wipType ?? wipType ?? '',
  wipTypeLocked: Boolean(option?.wipType),
  startDate: option?.startDate ? new Date(option.startDate) : new Date(),
  currentCost: toAmount(option?.totalCost),
  cost: 0,
  breakdowns: []
});

export const buildNewWipRow = (wipType) => ({
  rowKey: nextRowKey(),
  wipRegistrationId: null,
  wipaCode: '',
  wipName: '',
  serialOrModelNo: '',
  wipType: wipType ?? '',
  startDate: new Date(),
  currentCost: 0,
  cost: 0,
  breakdowns: []
});

export const buildBreakdownLine = () => ({
  costDescription: '',
  supplierId: '',
  amount: ''
});

const trimOrNull = (value) => {
  const text = String(value ?? '').trim();
  return text || null;
};

export const buildWipRegistrationPayload = (data) => ({
  assetGroupId: data?.assetGroupId,
  remarks: trimOrNull(data?.remarks),
  wips: (data?.wips ?? []).map((wip) => ({
    ...(wip?.wipRegistrationId
      ? { wipRegistrationId: wip.wipRegistrationId }
      : {}),
    wipName: trimOrNull(wip?.wipName),
    serialOrModelNo: trimOrNull(wip?.serialOrModelNo),
    wipType: toAmount(wip?.wipType) || null,
    startDate: toIsoOrNull(wip?.startDate),
    cost: sumBreakdowns(wip?.breakdowns),
    breakdowns: (wip?.breakdowns ?? []).map((line) => ({
      costDescription: trimOrNull(line?.costDescription),
      supplierId: line?.supplierId || null,
      amount: toAmount(line?.amount)
    }))
  }))
});

export const buildWipUpdatePayload = (info, data) =>
  buildWipRegistrationPayload({
    assetGroupId: info?.assetGroupId,
    remarks: data?.remarks,
    wips: [
      {
        wipRegistrationId: info?.id,
        wipName: info?.wipName,
        serialOrModelNo: info?.serialOrModelNo,
        wipType: info?.wipType,
        startDate: info?.startDate,
        breakdowns: data?.lines ?? []
      }
    ]
  });

export const normalizeWipVoucher = (data) =>
  data
    ? (normalizePreviewVouchers({
        ...(data?.moduleWiseTransactionMaster ?? {}),
        ...data
      })[0] ?? null)
    : null;

const dash = (value) =>
  value === null || value === undefined || value === '' ? '-' : value;

const completionLabel = (value) => {
  if (value === true) return 'Completed';
  if (value === false) return 'In Progress';
  return '';
};

export const getColumns = ({ page, size }) => [
  {
    header: 'SL',
    id: 'sl',
    size: 50,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    header: 'WIP Code',
    accessorKey: 'wipaCode',
    cell: ({ getValue }) => dash(getValue())
  },
  {
    header: 'WIP Name',
    accessorKey: 'wipName',
    cell: ({ getValue }) => dash(getValue())
  },
  {
    header: 'Serial / Model No',
    accessorKey: 'serialOrModelNo',
    cell: ({ getValue }) => dash(getValue())
  },
  {
    header: 'WIP Type',
    id: 'wipType',
    accessorFn: (row) => row?.wipTypeName || wipTypeLabel(row?.wipType),
    cell: ({ getValue }) => dash(getValue())
  },
  {
    header: 'Asset Group',
    accessorKey: 'assetGroupName',
    cell: ({ getValue }) => dash(getValue())
  },
  {
    header: 'Start Date',
    accessorKey: 'startDate',
    cell: ({ getValue }) => dash(formatDate(getValue())),
    meta: { align: 'center' }
  },
  {
    header: 'Cost Lines',
    id: 'numberOfCostLines',
    accessorFn: (row) => toAmount(row?.numberOfCostLines),
    meta: { align: 'center' }
  },
  {
    header: 'Total Cost',
    id: 'totalCost',
    accessorFn: (row) => toAmount(row?.totalCost),
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Status',
    id: 'isCompleted',
    accessorFn: (row) => completionLabel(row?.isCompleted),
    cell: ({ row }) => {
      const value = row.original?.isCompleted;
      if (value !== true && value !== false) {
        return <StatusPill tone={NEUTRAL_TONE}>-</StatusPill>;
      }
      return (
        <StatusPill tone={value ? COMPLETED_TONE : IN_PROGRESS_TONE}>
          {completionLabel(value)}
        </StatusPill>
      );
    },
    meta: { align: 'center' }
  },
  {
    header: 'Created By',
    accessorKey: 'createdByName',
    cell: ({ row, getValue }) => (
      <div>
        <div>{dash(getValue())}</div>
        {row.original?.createdDate && (
          <small className="text-muted">
            {formatDate(row.original.createdDate)}
          </small>
        )}
      </div>
    )
  }
];

export const getSearchFields = ({ assetGroupOptions = [] }) => [
  {
    label: 'Search',
    name: 'Search',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Asset Group',
    name: 'AssetGroupId',
    isSearchable: true,
    options: assetGroupOptions,
    dataLabel: 'assetGroupName',
    dataValue: 'id',
    optionMaxWidth: '100%',
    isClearable: true
  },
  {
    label: 'WIP Type',
    name: 'WIPType',
    isSearchable: true,
    options: ASSET_TYPE_OPTIONS,
    dataLabel: 'label',
    dataValue: 'value',
    isClearable: true
  },
  {
    label: 'Status',
    name: 'IsCompleted',
    type: 'status',
    options: COMPLETION_OPTIONS,
    isClearable: true
  },
  {
    label: 'Start Date From',
    name: 'StartDateFrom',
    type: 'datePicker'
  },
  {
    label: 'Start Date To',
    name: 'StartDateTo',
    type: 'datePicker'
  }
];

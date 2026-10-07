// --- third-party packages ---
import React from 'react';
import { BsArrowDown, BsArrowDownUp, BsArrowUp } from 'react-icons/bs';

export const formatAccount = (name, code) => {
  if (!name) return '';
  return code ? `${name} (${code})` : name;
};

const GL_DISPLAY_FIELDS = [
  { label: 'Fixed Asset GL', name: 'assetGlName', no: 'assetGlAccNo' },
  {
    label: 'Depreciation Expense GL',
    name: 'depreciationExpenseAccName',
    no: 'depreciationExpenseAccNo'
  },
  {
    label: 'Accumulated Depreciation GL',
    name: 'accumulatedDepreciationAccName',
    no: 'accumulatedDepreciationAccNo'
  },
  { label: 'Gain/Loss GL', name: 'gainLossAccName', no: 'gainLossAccNo' },
  {
    label: 'Revaluation Reserve GL',
    name: 'revaluationReserveAccName',
    no: 'revaluationReserveAccNo'
  },
  { label: 'Payable GL', name: 'payableGLName', no: 'payableGLNo' },
  { label: 'Expense GL', name: 'expenseAccName', no: 'expenseAccNo' },
  { label: 'Receivable GL', name: 'receivableAccName', no: 'receivableAccNo' },
  { label: 'Cash GL', name: 'cashAccName', no: 'cashAccNo' }
];

export const toGlRows = (detail = {}) =>
  GL_DISPLAY_FIELDS.map(({ label, name, no }) => ({
    label,
    value: formatAccount(detail?.[name], detail?.[no])
  }));

export const sortRows = (rows = [], { key, direction }) => {
  if (!key || !direction) return rows;
  const factor = direction === 'asc' ? 1 : -1;
  return [...rows].sort(
    (a, b) =>
      String(a?.[key] ?? '').localeCompare(String(b?.[key] ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base'
      }) * factor
  );
};

export const nextSort = (current, key) => {
  if (current.key !== key) return { key, direction: 'asc' };
  if (current.direction === 'asc') return { key, direction: 'desc' };
  return { key: '', direction: '' };
};

export const SortableLabel = ({ label, sortKey, sort, onSort }) => {
  const isActive = sort.key === sortKey && Boolean(sort.direction);
  const Icon = !isActive
    ? BsArrowDownUp
    : sort.direction === 'asc'
      ? BsArrowUp
      : BsArrowDown;
  return (
    <button
      type="button"
      className="btn btn-link p-0 border-0 d-inline-flex align-items-center gap-1 text-reset fw-semibold text-decoration-none"
      style={{ font: 'inherit' }}
      title={`Sort by ${label}`}
      onClick={() => onSort(sortKey)}>
      {label}
      <Icon size={12} style={{ opacity: isActive ? 1 : 0.5 }} />
    </button>
  );
};

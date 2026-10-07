// --- third-party packages ---
import React from 'react';
import { BsArrowDown, BsArrowDownUp, BsArrowUp } from 'react-icons/bs';

export const sortRows = (rows = [], { key, direction }, accessors = {}) => {
  if (!key || !direction) return rows;
  const factor = direction === 'asc' ? 1 : -1;
  const getValue = accessors[key] ?? ((row) => row?.[key]);
  return [...rows].sort(
    (a, b) =>
      String(getValue(a) ?? '').localeCompare(
        String(getValue(b) ?? ''),
        undefined,
        {
          numeric: true,
          sensitivity: 'base'
        }
      ) * factor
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

export const toSortableHeadings = (columns, sort, onSort) =>
  columns.map(({ label, key, ...rest }) => ({
    ...rest,
    key,
    label: (
      <SortableLabel label={label} sortKey={key} sort={sort} onSort={onSort} />
    )
  }));

// --- other modules ---
import amountFormatter from '@accounting/utils/other-text';

export const isBlank = (value) =>
  value === null || value === undefined || value === '';

export const formatAmount = (value, empty = '-') =>
  isBlank(value) ? empty : amountFormatter(value);

export const formatCount = (value, empty = '-') =>
  typeof value === 'number' ? value.toLocaleString() : empty;

export const textColumn = (header, accessorKey, size) => ({
  header,
  accessorKey,
  ...(size ? { size } : {}),
  filterFn: 'customFilter'
});

export const amountColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  cell: ({ getValue }) => formatAmount(getValue(), ''),
  meta: { align: 'right' },
  enableColumnFilter: false
});

export const countColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  cell: ({ getValue }) => formatCount(getValue(), ''),
  meta: { align: 'right' },
  enableColumnFilter: false
});

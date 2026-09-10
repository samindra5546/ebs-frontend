import amountFormatter from '@accounting/utils/other-text';
import { format } from '@/shared/utils/dateFns';

/**
 * Shared `render` helpers for the purchase & inventory document lists
 * (Stock Requisition / GRN / Stock Issue), which display the same handful of
 * value shapes. Keeping them here stops the same three one-liners being
 * re-declared in every `*.constants.js`.
 */

export const renderDate = (value) =>
  value ? format(new Date(value), 'dd MMM, yyyy') : '-';

export const renderAmount = (value) => `BDT ${amountFormatter(value ?? 0)}`;

export const renderQuantity = (value) => amountFormatter(value ?? 0);

/** Falls back to the raw value when the API has not sent a `*Name` label. */
export const renderStatusBadge = (value, item) => (
  <span className="badge bg-secondary">{item?.statusName ?? value ?? '-'}</span>
);

/**
 * Resolves a dropdown-backed id to its label. Prefers whatever `*Name` the list
 * response already carries and only falls back to the dropdown when it doesn't
 * — so a list still reads correctly before its dropdown query resolves.
 *
 * Matches on `value` OR `id`: this module's enum dropdowns (Priority, Status)
 * return `{ value, name }` while its entity dropdowns return `{ id, name }`.
 * Compared as strings, since the keys are ints in some tables and GUIDs in others.
 */
export const resolveOptionLabel = (options, value, fallbackName) => {
  if (fallbackName) return fallbackName;

  const match = (options ?? []).find(
    (option) =>
      (option?.value !== undefined && String(option.value) === String(value)) ||
      (option?.id !== undefined && String(option.id) === String(value))
  );

  return match?.name ?? '-';
};

export const renderLookupBadge = (options, nameKey) => {
  // Named rather than a bare arrow so react/display-name can resolve a name.
  // This is a CommonTable `render(value, item)` callback, not a component -
  // it is invoked as a function, never mounted as JSX.
  const renderBadge = (value, item) => (
    <span className="badge bg-secondary">
      {resolveOptionLabel(options, value, item?.[nameKey])}
    </span>
  );

  return renderBadge;
};

// --- @requisition module ---
import RequisitionStatusChip from '@requisition/components/requisition-dashboard/RequisitionStatusChip';
import { REQUISITION_MODE } from '@requisition/utils/requisitionMode';

// --- other modules ---
import { formatDateWithTime12H } from '@/utilities/dateFormatter';
import { CustomOverlay } from '@accounting/components/common/DataTable/TableHelpers';
import amountFormatter from '@accounting/utils/other-text';

const orDash = ({ getValue }) => getValue() || '-';

/**
 * Columns only some requisitions carry (Partner / Purchase Reference for
 * Advance & Payment, Advance Purpose for Advance) - unchecked by default; the
 * user turns them on from DataTable's column settings (2026-11-08).
 */
const OPTIONAL_COLUMN_IDS = [
  'partnerTypeName',
  'partnerName',
  'requisitionRefName',
  'advancePurposeName'
];

/**
 * DataTable's `defaultHiddenColumns` for a mode. Requested By is the user
 * themselves in Maker mode, so it starts hidden there and shown in Approver
 * mode, where it says whose requisition it is. DataTable re-applies the list
 * when it changes, so a mode switch resets the column choice to that mode's.
 */
export const requisitionHiddenColumns = (mode) =>
  mode === REQUISITION_MODE.APPROVER
    ? OPTIONAL_COLUMN_IDS
    : [...OPTIONAL_COLUMN_IDS, 'requestedUser'];

/**
 * The GetAll row columns shared by the dashboard and Requisition Reports, so
 * the two lists cannot drift (they had: Reports' "In Amount" showed only the
 * FIRST line's amount, the dashboard the requisition total).
 *
 * - `page` / `size` number the SL column across pages.
 * - `onStatusClick(item)` makes the status chip a button (the dashboard opens
 *   the approvers list); without it the chip is plain.
 */
export const buildRequisitionColumns = ({ page, size, onStatusClick }) => [
  {
    header: 'SL',
    accessorKey: 'sl',
    size: 50,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false,
    meta: { hideInToggler: true }
  },
  {
    header: 'Requisition Date',
    accessorKey: 'requisitionDate',
    cell: ({ getValue }) => formatDateWithTime12H(getValue()),
    filterFn: 'dateFilter'
  },
  { header: 'Requisition Code', accessorKey: 'requisitionCode' },
  {
    header: 'Requisition Type',
    accessorKey: 'requisitionTypeName',
    cell: orDash
  },
  { header: 'Requested By', accessorKey: 'requestedUser', cell: orDash },
  // Only Advance / Payment requisitions carry a partner; the rest show "-".
  { header: 'Partner Type', accessorKey: 'partnerTypeName', cell: orDash },
  { header: 'Partner Name', accessorKey: 'partnerName', cell: orDash },
  {
    header: 'Purchase Reference',
    accessorKey: 'requisitionRefName',
    cell: orDash
  },
  // Only Advance requisitions carry a purpose.
  {
    header: 'Advance Purpose',
    accessorKey: 'advancePurposeName',
    cell: orDash
  },
  {
    // CustomOverlay, not the old hand-made hover box: that one was an
    // absolutely positioned child of the cell, so the table's scroll
    // container clipped it. This is DataTable's own tooltip, kept in its
    // container and flipped by popper when there is no room above.
    header: 'Subject',
    accessorKey: 'subject',
    size: 220,
    cell: ({ getValue }) => <CustomOverlay body={getValue()} maxLength={30} />
  },
  { header: 'Department', accessorKey: 'department', cell: orDash },
  {
    header: 'Approver',
    id: 'approverNames',
    accessorFn: (row) =>
      row?.requisitionApproverRemarks
        ?.map((approver) => approver?.approverName)
        ?.filter(Boolean)
        ?.join(', ') ?? '',
    cell: orDash
  },
  {
    header: 'In Amount',
    accessorKey: 'totalAmount',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  { header: 'Priority', accessorKey: 'priorityName', cell: orDash },
  {
    // Coloured like the matching dashboard status tile.
    header: 'Status',
    accessorKey: 'statusName',
    cell: ({ getValue, row }) => (
      <RequisitionStatusChip
        statusName={getValue()}
        onClick={onStatusClick ? () => onStatusClick(row.original) : null}
      />
    )
  },
  {
    header: 'Payment Status',
    accessorKey: 'paymentStatusName',
    cell: orDash
  }
];

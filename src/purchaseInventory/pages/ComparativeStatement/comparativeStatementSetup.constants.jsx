// --- third-party packages ---
import { MdEdit, MdRemoveRedEye } from 'react-icons/md';

// --- @accounting module ---
import { CustomOverlay } from '@accounting/components/common/DataTable/TableHelpers';
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import chipStyles from '@requisition/components/requisition-dashboard/RequisitionStatusChip.module.css';

const orDash = ({ getValue }) => getValue() || '-';

const statusKey = (name) =>
  String(name ?? '')
    .trim()
    .toLowerCase();

// Status is decided by NAME, never by id. Draft and Rejected go back to the
// preparer, so they sit on the Prepare CS tab; everything else a CS can be
// (Pending Approval, Approved, Rejected...) is on the Approval tab.
export const isPrepareStatus = (name) =>
  ['draft', 'rejected'].includes(statusKey(name));
// The backend calls a statement waiting for a decision "Submitted".
export const isAwaitingApproval = (name) =>
  ['submitted', 'pending approval'].includes(statusKey(name));
export const isApprovedStatus = (name) => statusKey(name) === 'approved';

const money = (item, value) =>
  `${item?.currencyCode ? `${item.currencyCode} ` : ''}${amountFormatter(value ?? 0)}`;

// Chip colour by the status NAME the row carries (never by id).
const STATUS_TONES = {
  pending: 'orange',
  'pending approval': 'orange',
  draft: 'neutral',
  submitted: 'orange',
  approved: 'green',
  rejected: 'red'
};

const renderStatus = ({ getValue }) => {
  const name = getValue();
  const tone =
    STATUS_TONES[
      String(name ?? '')
        .trim()
        .toLowerCase()
    ] ?? 'neutral';

  return (
    <span className={`${chipStyles.chip} ${chipStyles[`chip_${tone}`]}`}>
      {name ?? 'N/A'}
    </span>
  );
};

/**
 * Columns of the ComparativeStatement/GetPending row. The response shape is
 * ASSUMED (no sample yet): csNo, rfqId, rfqNo, requisitionNos, rfqSubject,
 * quotesReceived, totalInvited, lowestBidderName, lowestTotal, statusName,
 * canCreate, cannotCreateReason. Confirm against a real response.
 * `onAction(row)` opens the CS (Prepare CS / Open).
 */
export const buildPendingCsColumns = ({ page, size, onAction }) => [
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
  // No CS No here: it is generated once the CS is prepared, so it only shows
  // on the Approval tab (see buildApprovalCsColumns).
  { header: 'RFQ No', accessorKey: 'rfqNo' },
  { header: 'PR No', accessorKey: 'requisitionNos', cell: orDash },
  {
    header: 'Subject',
    accessorKey: 'rfqSubject',
    size: 220,
    cell: ({ getValue }) => <CustomOverlay body={getValue()} maxLength={30} />
  },
  {
    header: 'Quotes Received',
    id: 'quotesReceived',
    accessorFn: (row) =>
      `${row?.quotesReceived ?? 0} / ${row?.totalInvited ?? 0}`,
    meta: { align: 'center' }
  },
  { header: 'Lowest Bidder', accessorKey: 'lowestBidderName', cell: orDash },
  {
    header: 'Lowest Total',
    accessorKey: 'lowestTotal',
    cell: ({ getValue, row }) => money(row.original, getValue()),
    meta: { align: 'right' }
  },
  { header: 'Status', accessorKey: 'statusName', cell: renderStatus },
  {
    header: 'Action',
    id: 'action',
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false,
    meta: { hideInToggler: true },
    cell: ({ row }) => {
      const item = row.original;
      // A row that already has a CS is opened; otherwise it is prepared, and
      // the button stays disabled (with the reason) until the RFQ qualifies.
      const hasCs = Boolean(item?.csNo);
      const disabled = !hasCs && item?.canCreate === false;
      return (
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          disabled={disabled}
          title={disabled ? item?.cannotCreateReason : undefined}
          onClick={() => onAction(item)}>
          {hasCs ? 'Open' : 'Prepare CS'}
        </button>
      );
    }
  }
];

export const getPendingCsSearchFields = ({ supplierOptions = [] }) => [
  { label: 'RFQ No', name: 'rfqNo', type: 'text', placeholder: 'RFQ No' },
  {
    label: 'Requisition No',
    name: 'requisitionNo',
    type: 'text',
    placeholder: 'Requisition No'
  },
  {
    label: 'Vendor',
    name: 'supplierId',
    type: 'dropdown',
    options: supplierOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Vendor',
    isSearchable: true
  },
  { label: 'From Date', name: 'fromDate', type: 'datePicker' },
  { label: 'To Date', name: 'toDate', type: 'datePicker' }
];

/**
 * Columns of the Approval tab (ComparativeStatement/GetAll). Fields ASSUMED
 * like the pending list's, plus awardedToNames and awardedTotal.
 */
export const buildApprovalCsColumns = ({ page, size, onAction, onEdit }) => [
  ...buildPendingCsColumns({ page, size, onAction })
    .filter((column) =>
      [
        'sl',
        'rfqNo',
        'requisitionNos',
        'rfqSubject',
        'quotesReceived'
      ].includes(column.accessorKey ?? column.id)
    )
    // CS No sits right after SL, as it did before it left the Prepare tab.
    .flatMap((column) =>
      column.accessorKey === 'sl'
        ? [column, { header: 'CS No', accessorKey: 'csNo', cell: orDash }]
        : [column]
    ),
  { header: 'Awarded To', accessorKey: 'awardedToNames', cell: orDash },
  {
    header: 'Awarded Total',
    accessorKey: 'awardedTotal',
    cell: ({ getValue, row }) => money(row.original, getValue()),
    meta: { align: 'right' }
  },
  { header: 'Status', accessorKey: 'statusName', cell: renderStatus },
  {
    header: 'Action',
    id: 'action',
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false,
    meta: { hideInToggler: true },
    cell: ({ row }) => {
      const item = row.original;
      // Review while it waits for a decision, Send PO once approved and no PO
      // has gone out yet, otherwise just View.
      let label = 'View';
      if (isAwaitingApproval(item?.statusName)) label = 'Review';
      else if (isApprovedStatus(item?.statusName) && !item?.isPoCreated)
        label = 'Send PO';

      // A plain view is the eye icon, like the other lists' View action.
      if (label === 'View')
        return (
          <div className="d-flex justify-content-center gap-1">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              title="View"
              aria-label="View"
              onClick={() => onAction(item)}>
              <MdRemoveRedEye size={16} />
            </button>
            {/* A draft is still the preparer's: it can be edited. */}
            {statusKey(item?.statusName) === 'draft' && (
              <button
                type="button"
                className="btn btn-sm btn-warning"
                title="Edit"
                aria-label="Edit"
                onClick={() => onEdit(item)}>
                <MdEdit size={16} />
              </button>
            )}
          </div>
        );

      return (
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => onAction(item)}>
          {label}
        </button>
      );
    }
  }
];

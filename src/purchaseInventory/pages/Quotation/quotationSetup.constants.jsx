// --- third-party packages ---
import {
  MdOutlineEditNote,
  MdOutlineShoppingCart,
  MdOutlineTaskAlt,
  MdPendingActions
} from 'react-icons/md';

// --- @accounting module ---
import { CustomOverlay } from '@accounting/components/common/DataTable/TableHelpers';
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import chipStyles from '@requisition/components/requisition-dashboard/RequisitionStatusChip.module.css';

// --- @purchaseInventory module ---
import { renderDate } from '@purchaseInventory/Utils/listRenderers';

const orDash = ({ getValue }) => getValue() || '-';

/**
 * Status tiles above the list, in the order they are shown. `key` is the field
 * in `Quotation/StatusCount` and `id` is the `Status` the list request takes
 * when the tile is picked (Draft 1, Pending 2, Submitted 3, PO 4). The total is
 * not shown. `tone` is a colour of the requisition tiles' icon palette.
 */
export const QUOTATION_STATUS_TILES = [
  {
    key: 'pending',
    id: 2,
    label: 'Pending',
    hint: 'Awaiting vendor quote',
    tone: 'orange',
    icon: MdPendingActions
  },
  {
    key: 'submitted',
    id: 3,
    label: 'Submitted',
    hint: 'Quotation received',
    tone: 'blue',
    icon: MdOutlineTaskAlt
  },
  {
    key: 'draft',
    id: 1,
    label: 'Draft',
    hint: 'Saved, not submitted',
    tone: 'neutral',
    icon: MdOutlineEditNote
  },
  {
    key: 'po',
    id: 4,
    label: 'PO',
    hint: 'Converted to purchase order',
    tone: 'green',
    icon: MdOutlineShoppingCart
  }
];

// Status chip colours, by the status NAME the row carries; the chip itself is
// the requisition list's (its CSS module), so a status looks the same in both.
const STATUS_TONES = {
  draft: 'neutral',
  pending: 'orange',
  'awaiting quote': 'orange',
  submitted: 'blue',
  po: 'green'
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
 * Columns of the Quotation/GetAll row (keys confirmed against a real
 * response): rfqNo, requisitionNos, rfqSubject, supplierName,
 * submissionDeadline, quotationNo, totalAmount, statusName.
 * `page` / `size` number the SL column across pages.
 */
export const buildQuotationColumns = ({ page, size }) => [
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
  { header: 'RFQ No', accessorKey: 'rfqNo' },
  { header: 'PR No', accessorKey: 'requisitionNos', cell: orDash },
  {
    header: 'Subject',
    accessorKey: 'rfqSubject',
    size: 220,
    cell: ({ getValue }) => <CustomOverlay body={getValue()} maxLength={30} />
  },
  { header: 'Vendor', accessorKey: 'supplierName', cell: orDash },
  {
    header: 'Submission Deadline',
    accessorKey: 'submissionDeadline',
    cell: ({ getValue }) => renderDate(getValue())
  },
  { header: 'Quotation No', accessorKey: 'quotationNo', cell: orDash },
  {
    header: 'Total',
    accessorKey: 'totalAmount',
    cell: ({ getValue }) => amountFormatter(getValue() ?? 0),
    meta: { align: 'right' }
  },
  { header: 'Status', accessorKey: 'statusName', cell: renderStatus }
];

export const getQuotationSearchFields = ({
  supplierOptions = []
  // statusOptions = []
}) => [
  { label: 'RFQ No', name: 'rfqNo', type: 'text', placeholder: 'RFQ No' },
  {
    label: 'Quotation No',
    name: 'quotationNo',
    type: 'text',
    placeholder: 'Quotation No'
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
  // Status filter hidden for now (kept so it can be switched back on).
  // {
  //   label: 'Status',
  //   name: 'status',
  //   type: 'dropdown',
  //   options: statusOptions,
  //   dataLabel: 'name',
  //   dataValue: 'id',
  //   placeholder: 'Select Status'
  // }
];

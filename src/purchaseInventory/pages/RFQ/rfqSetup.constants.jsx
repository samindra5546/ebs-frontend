// --- @purchaseInventory module ---
import {
  renderAmount,
  renderDate,
  renderStatusBadge
} from '@purchaseInventory/Utils/listRenderers';

/**
 * Column order/keys mirror the Rfq/GetAll row. The response resolves
 * `purposeName` / `statusName` itself, so no dropdown lookup is needed here.
 */
// Purpose values the Rfq/GetAll `Purpose` filter takes; one list tab per value.
export const RFQ_PURPOSE = Object.freeze({ TRADE: 1, NON_TRADE: 2 });

export const RFQ_PURPOSE_TABS = [
  { key: RFQ_PURPOSE.TRADE, title: 'Trade' },
  { key: RFQ_PURPOSE.NON_TRADE, title: 'Non Trade' }
];

export const RFQ_LIST_HEADINGS = [
  { label: 'RFQ No', key: 'rfqNo' },
  { label: 'RFQ Date', key: 'rfqDate', render: renderDate },
  { label: 'Subject', key: 'subject' },
  { label: 'Purpose', key: 'purposeName' },
  { label: 'Requisition No', key: 'requisitionNos' },
  { label: 'Branch', key: 'branchName' },
  { label: 'Delivery Warehouse', key: 'deliveryWarehouseName' },
  {
    label: 'Submission Deadline',
    key: 'submissionDeadline',
    render: renderDate
  },
  { label: 'Vendors', key: 'supplierCount', className: 'text-center' },
  { label: 'Quotes Received', key: 'quotesReceived', className: 'text-center' },
  {
    label: 'Est. Amount',
    key: 'totalEstAmount',
    className: 'text-end',
    // The row carries its own currency; renderAmount would hardcode BDT.
    render: (value, item) =>
      renderAmount(value).replace('BDT', item?.currencyCode ?? 'BDT')
  },
  {
    label: 'Status',
    key: 'statusName',
    className: 'text-center',
    render: renderStatusBadge
  }
];

export const getRfqSearchFields = ({
  currencyOptions = [],
  supplierOptions = []
}) => [
  { label: 'RFQ No', name: 'rfqNo', type: 'text', placeholder: 'RFQ No' },
  { label: 'Subject', name: 'subject', type: 'text', placeholder: 'Subject' },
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
  {
    label: 'Currency',
    name: 'currencyCode',
    type: 'dropdown',
    options: currencyOptions,
    dataLabel: 'code',
    dataValue: 'code',
    placeholder: 'Select Currency',
    isSearchable: true
  },
  { label: 'From Date', name: 'fromDate', type: 'datePicker' },
  { label: 'To Date', name: 'toDate', type: 'datePicker' }
];

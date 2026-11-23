// --- third-party packages ---
import React from 'react';
import { useLocation } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import QuotationAttachmentList from '@purchaseInventory/pages/Quotation/QuotationAttachmentList';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import {
  renderDate,
  renderQuantity
} from '@purchaseInventory/Utils/listRenderers';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTable from '@accounting/components/common/CommonTable';
import amountFormatter from '@accounting/utils/other-text';

const ITEM_HEADINGS = [
  { label: 'SL', key: 'slNo' },
  { label: 'Item Code', key: 'itemCode' },
  { label: 'Description', key: 'description' },
  { label: 'UOM', key: 'uomName' },
  {
    label: 'Ordered Qty',
    key: 'orderedQty',
    className: 'text-end',
    render: renderQuantity
  },
  {
    label: 'Received Qty',
    key: 'receivedQty',
    className: 'text-end',
    render: renderQuantity
  },
  {
    label: 'Accepted Qty',
    key: 'acceptedQty',
    className: 'text-end',
    render: renderQuantity
  },
  {
    label: 'Rejected Qty',
    key: 'rejectedQty',
    className: 'text-end',
    render: renderQuantity
  },
  {
    label: 'Unit Rate',
    key: 'unitRate',
    className: 'text-end',
    render: renderQuantity
  },
  {
    label: 'Amount',
    key: 'amount',
    className: 'text-end',
    render: renderQuantity
  },
  { label: 'Batch / Serial', key: 'batchSerial' },
  { label: 'Bin', key: 'warehouseLocationName' }
];

/**
 * Read-only GRN: loads GoodsReceiptNote/Get/{id} and shows it. No form, no
 * actions. The id comes from the row the list passed in the route state.
 */
const GrnView = () => {
  const location = useLocation();
  const grnId = location.state?.data?.id;
  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.grn;

  const { data: res, isLoading } = useGET(
    `${API.GET_GRN}/${grnId}`,
    null,
    Boolean(grnId),
    true
  );
  const info = res?.data;

  const facts = [
    ['GRN No', info?.grnNo],
    ['Receive Date', renderDate(info?.receiveDate)],
    ['PO', info?.lpoNo],
    ['Vendor', info?.vendorName],
    ['Vendor Invoice No', info?.vendorInvoiceNo],
    ['Invoice Date', renderDate(info?.invoiceDate)],
    ['Challan No', info?.challanNo],
    ['Branch', info?.branchName],
    ['Receiving Warehouse', info?.receivingWarehouseName],
    ['QA By', info?.qaByName],
    ['Status', info?.statusName],
    ['Journal Entry No', info?.journalEntryNo],
    [
      'Total Amount',
      info?.totalAmount === undefined
        ? '-'
        : `${info?.currencyCode ?? ''} ${amountFormatter(info.totalAmount)}`.trim()
    ],
    ['Remarks', info?.remarks]
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[VIEW]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">GRN / Details</h4>
            </div>
            <div className="card-body">
              {!grnId && (
                <p className="mb-0">Open a GRN from the list to view it.</p>
              )}
              {grnId && isLoading && <p className="mb-0">Loading...</p>}
              {info && (
                <>
                  <div className="row g-3 mb-4">
                    {facts.map(([label, value]) => (
                      <div className="col-12 col-sm-6 col-lg-3" key={label}>
                        <div className="text-muted small">{label}</div>
                        <div className="fw-semibold">{value || '-'}</div>
                      </div>
                    ))}
                  </div>

                  <h5 className="mb-2"># Items</h5>
                  <CommonTable
                    headings={ITEM_HEADINGS}
                    data={{ data: info?.details ?? [] }}
                    isLoading={false}
                    page={0}
                    size={0}
                  />

                  {(info?.attachments ?? []).length > 0 && (
                    <div className="mt-4">
                      <h5 className="mb-2"># Attachments</h5>
                      <QuotationAttachmentList
                        attachments={info.attachments}
                        downloadEndpoint={API.DOWNLOAD_GRN_ATTACHMENT}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default GrnView;

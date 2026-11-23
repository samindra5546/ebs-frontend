// --- third-party packages ---
import React, { useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { Button } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { MdSend } from 'react-icons/md';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { buildCompanyAddress } from '@accounting/utilities/pdfCompanyHeader';
import { getPdfCompany } from '@accounting/utilities/pdfCompanyStore';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import amountFormatter, {
  checkForConfirmation
} from '@accounting/utils/other-text';

// --- local ---
import {
  buildInfoColumns,
  buildRejection,
  buildTermsList,
  buildTotalsRows,
  itemDescription,
  show
} from './purchaseOrderDetails.constants';
import { buildPurchaseOrderPdfContent } from './purchaseOrderDetailsPdfContent';
import styles from './PurchaseOrderDetails.module.css';
import {
  PURCHASE_ORDER_STATUS,
  resolvePurchaseOrderStatus
} from './purchaseOrderStatus';

const InfoRow = ({ label, value }) => (
  <div className={styles.infoRow}>
    <span className={styles.infoLabel}>{label}</span>
    <span className={styles.infoValue}>: {value}</span>
  </div>
);

const EXCEL_COLUMNS = [
  { key: 'slNo', label: 'Sl. No', align: 'center', width: 8 },
  { key: 'item', label: 'Item', width: 40 },
  { key: 'quantity', label: 'Qty', format: '#,##0.00', width: 12 },
  { key: 'unit', label: 'Unit', align: 'center', width: 10 },
  { key: 'unitPrice', label: 'Unit Price', format: '#,##0.00', width: 15 },
  { key: 'discountAmount', label: 'Discount', format: '#,##0.00', width: 15 },
  { key: 'subtotal', label: 'Subtotal', format: '#,##0.00', width: 16 }
];

const PurchaseOrderDetails = () => {
  const location = useLocation();
  const id = location.state?.data?.id;
  const [excelLoading, setExcelLoading] = useState(false);

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.purchaseOrder;

  const [sendingEmail, setSendingEmail] = useState(false);
  const { hasUpdatePermission } = useAccessPermission();

  const {
    data: poRes,
    isLoading,
    refetch
  } = useGET(`${API.PURCHASE_ORDER_GET_FOR_PRINT}/${id}`, null, Boolean(id));
  const INFO = poRes?.data ?? {};

  const status = resolvePurchaseOrderStatus(
    INFO.status ?? location.state?.data?.status,
    INFO.statusName
  );
  const isSentToVendor = status === PURCHASE_ORDER_STATUS.SENT_TO_VENDOR;
  const canSendToVendor =
    hasUpdatePermission &&
    (status === PURCHASE_ORDER_STATUS.APPROVED || isSentToVendor);
  const sendLabel = isSentToVendor ? 'Resend E-mail' : 'Send to Vendor';

  const handleSendToVendor = async () => {
    const confirmed = await checkForConfirmation({
      msg: isSentToVendor
        ? 'The purchase order will be e-mailed to the vendor again.'
        : 'The purchase order will be e-mailed to the vendor and marked as Sent to Vendor.'
    });
    if (!confirmed) return;

    setSendingEmail(true);
    try {
      const response = await purchaseInventoryAxiosInstance.post(
        `${API.PURCHASE_ORDER_SEND_EMAIL}/${id}`
      );
      notifySuccess(
        response?.data?.message ||
          (isSentToVendor
            ? 'E-mail sent to the vendor again'
            : 'Purchase Order sent to the vendor')
      );
      refetch();
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Failed to send the e-mail'
      );
    } finally {
      setSendingEmail(false);
    }
  };

  const items = INFO.items ?? [];
  const info = buildInfoColumns(INFO);
  const totalsRows = buildTotalsRows(INFO);
  const termsList = buildTermsList(INFO.terms ?? {});
  const rejection = buildRejection(INFO);

  const { company } = getPdfCompany();
  const fileName = getFormattedFileName(INFO.poNo || 'Purchase-Order');

  const buildPdf = () =>
    pdfMake.createPdf(
      createDocDef({ content: buildPurchaseOrderPdfContent(INFO) }, fileName),
      undefined,
      undefined,
      vfs_fonts
    );

  const handlePrint = () => buildPdf().print();
  const handleDownloadPdf = () => buildPdf().download(`${fileName}.pdf`);

  const handleExportExcel = () => {
    const COLS = EXCEL_COLUMNS.length;
    const LEFT_SPAN = 4;
    const RIGHT_SPAN = COLS - LEFT_SPAN;
    const rowCount = Math.max(info.left.length, info.right.length);
    const line = (row) => (row ? `${row[0]} : ${row[1]}` : '');
    const textRow = (text, extra = {}) => ({
      item: text,
      extra: { bold: false, bgColor: null, align: 'left', ...extra }
    });

    exportStyledXL({
      treeData: items.map((item, index) => ({
        ...item,
        slNo: item.slNo ?? index + 1,
        item: [show(item.productName), itemDescription(item)]
          .filter(Boolean)
          .join(' - ')
      })),
      filename: fileName,
      decorationStyle: EXCEL_COLUMNS,
      topHeaders: [
        [
          {
            title: 'Purchase Order',
            colspan: COLS,
            align: 'center',
            fontSize: 14,
            bold: true
          }
        ],
        [],
        ...Array.from({ length: rowCount }, (_, index) => [
          { title: line(info.left[index]), colspan: LEFT_SPAN, align: 'left' },
          {
            title: line(info.right[index]),
            colspan: RIGHT_SPAN,
            align: 'left'
          }
        ]),
        []
      ],
      extraRow: [
        ...totalsRows.map(({ label, value, bold }) => ({
          item: label,
          subtotal: value,
          extra: {
            bold: true,
            bgColor: bold ? 'D9D9D9' : 'F2F2F2',
            align: 'right'
          }
        })),
        textRow(`In Words : ${show(INFO.amountInWords)}`),
        ...(termsList.length
          ? [
              textRow('Terms & Condition', { bold: true, bgColor: 'eeeeee' }),
              ...termsList.map((row, index) => ({
                slNo: index + 1,
                item: `${row.label} : ${row.value}`,
                extra: { bold: false, bgColor: null, align: 'left' }
              }))
            ]
          : []),
        textRow(`Remarks : ${show(INFO.remarks)}`),
        ...(rejection
          ? [
              textRow(rejection.title, { bold: true, bgColor: 'F8D7DA' }),
              textRow(rejection.reason)
            ]
          : [])
      ],
      setIsLoading: setExcelLoading
    });
  };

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
            <div
              className={`d-flex justify-content-end gap-2 mt-3 me-3 ${styles.noPrint}`}>
              {canSendToVendor && (
                <Button
                  type="button"
                  variant="primary"
                  className="me-1"
                  onClick={handleSendToVendor}
                  disabled={isLoading || sendingEmail}>
                  <MdSend className="me-1" />
                  {sendingEmail ? 'Sending...' : sendLabel}
                </Button>
              )}
              <CommonTooltip text="Print">
                <button
                  type="button"
                  className="btn btn-success shadow sharp me-1"
                  onClick={handlePrint}
                  disabled={isLoading}>
                  <BsPrinter className="fs-3" />
                </button>
              </CommonTooltip>
              <CommonTooltip text="PDF">
                <button
                  type="button"
                  className="btn btn-success shadow sharp me-1"
                  onClick={handleDownloadPdf}
                  disabled={isLoading}>
                  <BsFiletypePdf className="fs-3" />
                </button>
              </CommonTooltip>
              <CommonTooltip text="Excel">
                <button
                  type="button"
                  className="btn btn-info shadow sharp me-1"
                  onClick={handleExportExcel}
                  disabled={isLoading || excelLoading}>
                  <SiMicrosoftexcel className="fs-3" />
                </button>
              </CommonTooltip>
            </div>

            <div className="card-body">
              <div className={`bg-white p-4 ${styles.printArea}`}>
                <div className={styles.companyHeader}>
                  <h4 className="mb-1">{show(company?.name)}</h4>
                  <div>{buildCompanyAddress(company) || ''}</div>
                  <div className="fw-bold mt-2">Purchase Order</div>
                </div>

                <div className="row mb-3 align-items-start">
                  {[info.left, info.right].map((column, columnIndex) => (
                    <div className="col-12 col-lg-6" key={columnIndex}>
                      {column.map(([label, value]) => (
                        <InfoRow key={label} label={label} value={value} />
                      ))}
                    </div>
                  ))}
                </div>

                <table className={styles.grid}>
                  <thead>
                    <tr>
                      <th>Sl. No</th>
                      <th>Item</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th>Discount</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length ? (
                      items.map((item, index) => (
                        <tr key={item.slNo ?? index}>
                          <td className="text-center">
                            {item.slNo ?? index + 1}
                          </td>
                          <td>
                            <div>{show(item.productName)}</div>
                            {itemDescription(item) && (
                              <small>{itemDescription(item)}</small>
                            )}
                          </td>
                          <td className="text-end">
                            {amountFormatter(item.quantity)} {item.unit ?? ''}
                          </td>
                          <td className="text-end">
                            {amountFormatter(item.unitPrice)}
                          </td>
                          <td className="text-end">
                            {amountFormatter(item.discountAmount)}
                          </td>
                          <td className="text-end">
                            {amountFormatter(item.subtotal)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-center">
                          No items
                        </td>
                      </tr>
                    )}
                    {totalsRows.map(({ label, value, bold }) => (
                      <tr key={label} className={bold ? 'fw-bold' : ''}>
                        <td colSpan={5} className="text-end">
                          {label}
                        </td>
                        <td className="text-end">{amountFormatter(value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mb-3">
                  <span className="fw-bold">In Words : </span>
                  {show(INFO.amountInWords)}
                </div>

                <table className={styles.grid}>
                  <thead>
                    <tr>
                      <th style={{ width: '4rem' }}>Sl. No</th>
                      <th style={{ width: '14rem' }}>Terms &amp; Condition</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {termsList.length ? (
                      termsList.map((row, index) => (
                        <tr key={row.label}>
                          <td className="text-center">{index + 1}</td>
                          <td>{row.label}</td>
                          <td className="text-break">{row.value}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="text-center">
                          -
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <div className="mb-3">
                  <div className="fw-bold">Remarks</div>
                  <div className="text-break">{show(INFO.remarks)}</div>
                </div>

                {rejection && (
                  <table className={styles.grid}>
                    <thead>
                      <tr>
                        <th className={styles.rejectTitle}>
                          {rejection.title}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="text-break">{rejection.reason}</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PurchaseOrderDetails;

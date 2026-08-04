import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { BsArrowLeft, BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import pdfMake from 'pdfmake/build/pdfmake.js';

import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useGET from '@accounting/hooks/use-get.hook';
import amountFormatter from '@accounting/utils/other-text';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';

import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import styles from './PurchaseOrderDetails.module.css';
import { buildPurchaseOrderPdfContent } from './purchaseOrderDetailsPdfContent';
import { buildTermsList } from './purchaseOrderDetails.constants';

// Show '-' for null/undefined/empty values (0 is a valid value, not "empty").
const show = (value) => (value === 0 || value ? value : '-');

const dateRender = (value) =>
  value ? format(new Date(value), 'dd/MM/yyyy') : '-';

const PurchaseOrderDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const id = location.state?.data?.id;
  const [excelLoading, setExcelLoading] = useState(false);

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.purchaseOrder;

  const { data: poRes, isLoading } = useGET(
    `${API.PURCHASE_ORDER_GET_FOR_PRINT}/${id}`,
    null,
    Boolean(id)
  );
  const INFO = poRes?.data ?? {};

  const items = INFO.items ?? [];
  const supplier = INFO.supplier ?? {};
  const issuingAuthority = INFO.issuingAuthority ?? {};
  const terms = INFO.terms ?? {};
  const termsList = buildTermsList(terms, amountFormatter);

  const totalValue = parseFloat(INFO.totalValue) || 0;
  const otherCost = parseFloat(INFO.otherCost) || 0;
  const overallDiscount = parseFloat(INFO.discountAmount) || 0;
  const vatAmount = parseFloat(INFO.vatAmount) || 0;
  const aitAmount = parseFloat(INFO.aitAmount) || 0;
  const grandTotal = parseFloat(INFO.grandTotal) || 0;

  const amountInWords = show(INFO.amountInWords);

  const fileName = getFormattedFileName(INFO.poNo || 'Purchase-Order');

  const buildPdfContent = () =>
    buildPurchaseOrderPdfContent({
      INFO,
      items,
      supplier,
      issuingAuthority,
      termsList,
      totalValue,
      otherCost,
      overallDiscount,
      vatAmount,
      aitAmount,
      grandTotal,
      amountInWords
    });

  const handleDownloadPdf = () => {
    const docDef = createDocDef({ content: buildPdfContent() }, fileName);
    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${fileName}.pdf`);
  };

  const handlePrint = () => {
    const docDef = createDocDef({ content: buildPdfContent() }, fileName);
    pdfMake.createPdf(docDef, undefined, undefined, vfs_fonts).print();
  };

  // Same shape as the other report previews (AssetDetailsReport.jsx,
  // CustomerWiseBalance.jsx) - exportStyledXL gives a title row above the
  // table, a colored/bold header row, and a frozen (sticky) header, none of
  // which the plain exportToExcel util provides. Everything shown on screen
  // (header fields, supplier/issuing authority, items, totals, amount in
  // words) is reproduced in the sheet via topHeaders (above the item table)
  // and extraRow (below it).
  const excelDecoration = [
    { key: 'slNo', label: 'Sl. No.', align: 'center', width: 8 },
    { key: 'productName', label: 'Product Name', width: 28 },
    { key: 'description', label: 'Description', width: 25 },
    { key: 'unit', label: 'Unit', align: 'center', width: 14 },
    { key: 'quantity', label: 'Qty', format: '#,##0.00', width: 12 },
    {
      key: 'unitPrice',
      label: 'Unit Price',
      format: '#,##0.00',
      width: 15
    },
    {
      key: 'discountAmount',
      label: 'Discount',
      format: '#,##0.00',
      width: 15
    },
    {
      key: 'subtotal',
      label: 'Total Price',
      format: '#,##0.00',
      width: 16
    }
  ];

  const handleExportExcel = () => {
    const COLS = excelDecoration.length; // 9
    const LEFT_SPAN = 5;
    const RIGHT_SPAN = COLS - LEFT_SPAN; // 4

    const infoRow = (leftText, rightText) => [
      { title: leftText, colspan: LEFT_SPAN, align: 'left' },
      { title: rightText, colspan: RIGHT_SPAN, align: 'left' }
    ];

    const sectionHeaderRow = (leftText, rightText) => [
      {
        title: leftText,
        colspan: LEFT_SPAN,
        align: 'center',
        bold: true,
        bgColor: 'eeeeee'
      },
      {
        title: rightText,
        colspan: RIGHT_SPAN,
        align: 'center',
        bold: true,
        bgColor: 'eeeeee'
      }
    ];

    const topHeaders = [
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
      infoRow(
        `Purchased Order Reference : ${show(INFO.poNo)}`,
        `Date : ${dateRender(INFO.dateOrdered)}`
      ),
      infoRow(
        `Cost Head : ${show(INFO.costHead)}`,
        `Expected Arrival Date : ${dateRender(INFO.expectedArrivalDate)}`
      ),
      infoRow(
        `Requisition No : ${show(INFO.requisitionNo)}`,
        `Status : ${show(INFO.statusName)}`
      ),
      infoRow(
        `RFQ No : ${show(INFO.rfqNo)}`,
        `Place of Delivery : ${show(INFO.placeOfDelivery)}`
      ),
      infoRow(
        `Delivery Address : ${show(INFO.deliveryAddress)}`,
        `Currency : ${show(INFO.currencyName)}`
      ),
      infoRow(
        `Remarks : ${show(INFO.remarks)}`,
        `Budget Balance : ${amountFormatter(INFO.budgetBalance)}`
      ),
      [],
      sectionHeaderRow(
        "Supplier's Information",
        'Purchase Order Issuing Authority'
      ),
      infoRow(
        `Company Name : ${show(supplier.companyName)}`,
        `Company Name : ${show(issuingAuthority.companyName)}`
      ),
      infoRow(
        `Address : ${show(supplier.address)}`,
        `Address : ${show(issuingAuthority.address)}`
      ),
      infoRow(
        `Representative : ${show(supplier.representative)}`,
        `Representative : ${show(issuingAuthority.representative)}`
      ),
      infoRow(
        `Contact Number : ${show(supplier.contactNumber)}`,
        `Contact Number : ${show(issuingAuthority.contactNumber)}`
      ),
      infoRow(
        `Email Address : ${show(supplier.email)}`,
        `Email Address : ${show(issuingAuthority.email)}`
      ),
      [],
      [
        {
          title: 'Supply of Items',
          colspan: COLS,
          align: 'center',
          bold: true,
          bgColor: 'eeeeee'
        }
      ]
    ];

    const reportRows = items.map((item, index) => ({
      ...item,
      slNo: index + 1
    }));

    const totalsRow = (label, value, isGrandTotal = false) => ({
      productName: label,
      subtotal: value,
      extra: {
        bold: true,
        bgColor: isGrandTotal ? 'D9D9D9' : 'F2F2F2',
        align: 'right'
      }
    });

    const textRow = (text) => ({
      productName: text,
      extra: { bold: false, bgColor: null, align: 'left' }
    });

    const termsRow = (slNo, label, value) => ({
      slNo,
      productName: label,
      description: value,
      extra: { bold: false, bgColor: null, align: 'left' }
    });

    exportStyledXL({
      treeData: reportRows,
      filename: fileName,
      decorationStyle: excelDecoration,
      topHeaders,
      extraRow: [
        totalsRow('Total Price', totalValue),
        totalsRow('Other Cost', otherCost),
        totalsRow('Discount', overallDiscount),
        totalsRow(`VAT (${show(INFO.vatPercent)}%)`, vatAmount),
        totalsRow(`AIT (${show(INFO.aitPercent)}%)`, aitAmount),
        totalsRow('Grand Total Price', grandTotal, true),
        textRow(`In Words : ${amountInWords}`),
        ...(termsList.length
          ? [
              {
                productName: 'Terms and Conditions',
                extra: { bold: true, bgColor: 'eeeeee', align: 'left' }
              },
              ...termsList.map((row, index) =>
                termsRow(index + 1, row.label, row.value)
              )
            ]
          : []),
        textRow(
          '*This is a software generated document. No signature is required.*'
        ),
        textRow(
          `Print Date : ${format(new Date(), 'M/d/yyyy, h:mm:ss a')}`
        )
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
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div
              className={`card-header d-flex justify-content-between align-items-center ${styles['no-print']}`}>
              <h4 className="card-title">Purchase Order / Details</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div
              className={`d-flex justify-content-end gap-2 mt-3 me-3 ${styles['no-print']}`}>
              <CommonTooltip text="Print">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="btn btn-success shadow sharp me-1"
                  disabled={isLoading}>
                  <BsPrinter className="fs-3" />
                </button>
              </CommonTooltip>
              <CommonTooltip text="PDF">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="btn btn-success shadow sharp me-1"
                  disabled={isLoading}>
                  <BsFiletypePdf className="fs-3" />
                </button>
              </CommonTooltip>
              <CommonTooltip text="Excel">
                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="btn btn-info shadow sharp me-1"
                  disabled={isLoading || excelLoading}>
                  <SiMicrosoftexcel className="fs-3" />
                </button>
              </CommonTooltip>
            </div>

            <div className="card-body">
              <div className={`bg-white p-4 ${styles['print-area']}`}>
                <table className="table mb-3">
                  <tbody>
                    <tr>
                      <td colSpan={2} className="text-center fw-600 fs-3">
                        Purchase Order
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="row mb-3">
                  <div className="col-6">
                    <div>Purchased Order Reference : {show(INFO.poNo)}</div>
                    <div>Cost Head : {show(INFO.costHead)}</div>
                    <div>Requisition No : {show(INFO.requisitionNo)}</div>
                    <div>RFQ No : {show(INFO.rfqNo)}</div>
                    <div>Delivery Address : {show(INFO.deliveryAddress)}</div>
                    <div>Remarks : {show(INFO.remarks)}</div>
                  </div>
                  <div className="col-6">
                    <div>Date : {dateRender(INFO.dateOrdered)}</div>
                    <div>
                      Expected Arrival Date :{' '}
                      {dateRender(INFO.expectedArrivalDate)}
                    </div>
                    <div>Status : {show(INFO.statusName)}</div>
                    <div>Place of Delivery : {show(INFO.placeOfDelivery)}</div>
                    <div>Currency : {show(INFO.currencyName)}</div>
                    <div>
                      Budget Balance : {amountFormatter(INFO.budgetBalance)}
                    </div>
                  </div>
                </div>

                <table className="table mb-3">
                  <thead>
                    <tr>
                      <th
                        className={`text-center ${styles['section-header']}`}
                        colSpan={1}>
                        Supplier's Information
                      </th>
                      <th
                        className={`text-center ${styles['section-header']}`}
                        colSpan={1}>
                        Purchase Order Issuing Authority
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Company Name : {show(supplier.companyName)}</td>
                      <td>
                        Company Name : {show(issuingAuthority.companyName)}
                      </td>
                    </tr>
                    <tr>
                      <td>Address : {show(supplier.address)}</td>
                      <td>Address : {show(issuingAuthority.address)}</td>
                    </tr>
                    <tr>
                      <td>Representative : {show(supplier.representative)}</td>
                      <td>
                        Representative : {show(issuingAuthority.representative)}
                      </td>
                    </tr>
                    <tr>
                      <td>Contact Number : {show(supplier.contactNumber)}</td>
                      <td>
                        Contact Number : {show(issuingAuthority.contactNumber)}
                      </td>
                    </tr>
                    <tr>
                      <td>Email Address : {show(supplier.email)}</td>
                      <td>Email Address : {show(issuingAuthority.email)}</td>
                    </tr>
                  </tbody>
                </table>

                <table className="table mb-3">
                  <thead>
                    <tr>
                      <th
                        className={`text-center ${styles['section-header']}`}
                        colSpan={8}>
                        Supply of Items
                      </th>
                    </tr>
                    <tr>
                      <th className={styles['section-header']}>Sl. No.</th>
                      <th className={styles['section-header']}>
                        Product Name
                      </th>
                      <th className={styles['section-header']}>
                        Description
                      </th>
                      <th className={styles['section-header']}>Unit</th>
                      <th className={`text-end ${styles['section-header']}`}>
                        Qty
                      </th>
                      <th className={`text-end ${styles['section-header']}`}>
                        Unit Price
                      </th>
                      <th className={`text-end ${styles['section-header']}`}>
                        Discount
                      </th>
                      <th className={`text-end ${styles['section-header']}`}>
                        Total Price
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length ? (
                      items.map((item, index) => (
                        <tr key={item.slNo ?? index}>
                          <td>{index + 1}</td>
                          <td>{show(item.productName)}</td>
                          <td>{show(item.description)}</td>
                          <td>{show(item.unit)}</td>
                          <td className="text-end">{show(item.quantity)}</td>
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
                        <td colSpan={8} className="text-center">
                          No items
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td colSpan={7} className="text-end">
                        Total Price
                      </td>
                      <td className="text-end">
                        {amountFormatter(totalValue)}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={7} className="text-end">
                        Other Cost
                      </td>
                      <td className="text-end">
                        {amountFormatter(otherCost)}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={7} className="text-end">
                        Discount
                      </td>
                      <td className="text-end">
                        {amountFormatter(overallDiscount)}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={7} className="text-end">
                        VAT 
                      </td>
                      <td className="text-end">{amountFormatter(vatAmount)}</td>
                    </tr>
                    <tr>
                      <td colSpan={7} className="text-end">
                        AIT 
                      </td>
                      <td className="text-end">{amountFormatter(aitAmount)}</td>
                    </tr>
                    <tr>
                      <td colSpan={7} className="text-end fw-bold">
                        Grand Total Price
                      </td>
                      <td className="text-end fw-bold">
                        {amountFormatter(grandTotal)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="mb-3">In Words : {amountInWords}</div>

                <table className="table mb-3" style={{ tableLayout: 'fixed' }}>
                  <colgroup>
                    <col style={{ width: '3%' }} />
                    <col style={{ width: '14%' }} />
                    <col style={{ width: '83%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th
                        className={`text-center ${styles['section-header']}`}
                        colSpan={3}>
                        Terms and Conditions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {termsList.length ? (
                      termsList.map((row, index) => (
                        <tr key={row.label}>
                          <td>{index + 1}</td>
                          <td>{row.label}</td>
                          <td style={{ wordBreak: 'break-word' }}>
                            {row.value}
                          </td>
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

                <div className="d-flex justify-content-between mt-4">
                  <div>
                    *This is a software generated document. No signature is
                    required.*
                  </div>
                  <div className="text-end">
                    <div>{show(issuingAuthority.companyName)}</div>
                    <div>{show(issuingAuthority.address)}</div>
                  </div>
                </div>
                <div className="d-flex justify-content-between mt-2">
                  <div>
                    Print Date : {format(new Date(), 'M/d/yyyy, h:mm:ss a')}
                  </div>
                  <div>Page 1 of 1</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PurchaseOrderDetails;

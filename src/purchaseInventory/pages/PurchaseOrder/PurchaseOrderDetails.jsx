import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { BsArrowLeft, BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import pdfMake from 'pdfmake/build/pdfmake.js';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonTooltip from '../../../accounting/components/common/CommonTooltip';
import useGET from '../../../accounting/hooks/use-get.hook';
import amountFormatter from '../../../accounting/utils/other-text';
import { getFormattedFileName } from '../../../accounting/utils/commonFunc';
import { directExcelExport } from '../../../accounting/utils/exportToExcel';
import { createDocDef } from '../../../accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '../../../accounting/utilities/vfs_fonts';
import toWords from '../../../accounting/utils/numberToWordsBD';
import logo from '../../../images/logo/logo.svg';
import { API as ACCOUNTING_API } from '../../../accounting/api/endpoints';

import { API } from '../../api/purchaseInventoryEndPoints';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import styles from './PurchaseOrderDetails.module.css';

// Show '-' for null/undefined/empty values (0 is a valid value, not "empty").
const show = (value) => (value === 0 || value ? value : '-');

const dateRender = (value) =>
  value ? format(new Date(value), 'dd/MM/yyyy') : '-';
const TERMS_FIELDS = [
  { label: 'Template Name', key: 'templateName' },
  { label: 'Delivery Days', key: 'deliveryDays' },
  { label: 'Partial Delivery', key: 'partialDelivery' },
  { label: 'Delivery Mode', key: 'deliveryMode' },
  { label: 'Contact Person (Plant)', key: 'contactPersonPlant' },
  { label: 'Transport Cost', key: 'transportCost', isAmount: true },
  { label: 'Payment Mode', key: 'paymentMode' },
  { label: 'Payment Term', key: 'paymentTerm' },
  { label: 'Work Completion Period', key: 'workCompletionPeriod' },
  { label: 'Service Location', key: 'serviceLocation' },
  { label: 'VAT Status', key: 'vatStatus' },
  { label: 'VAT %', key: 'vatPercent' },
  { label: 'VAT Amount', key: 'vatAmount', isAmount: true },
  { label: 'AIT Status', key: 'aitStatus' },
  { label: 'AIT %', key: 'aitPercent' },
  { label: 'AIT Amount', key: 'aitAmount', isAmount: true },
  { label: 'Guarantee / Warranty', key: 'guaranteeWarranty' },
  { label: 'Liquidated Damages', key: 'liquidatedDamages' },
  { label: 'Replacement Policy', key: 'replacementPolicy' },
  { label: 'PO Cancellation Rights', key: 'poCancellationRights' },
  { label: 'Scope of Service', key: 'scopeOfService' },
  { label: 'Others Terms', key: 'othersTerms' }
];

const PurchaseOrderDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const id = location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.purchaseOrder;

  const { data: poRes, isLoading } = useGET(
    `${API.PURCHASE_ORDER_GET}/${id}`,
    null,
    Boolean(id)
  );
  const INFO = poRes?.data ?? {};

  const items = INFO.items ?? [];
  const terms = INFO.terms ?? {};

  // The Get response doesn't return a resolved supplier name, only supplierId.
  const supplierName = INFO.supplierName ?? null;

  const { data: warehouseRes } = useGET(API.DROPDOWN_WAREHOUSE, null, true);
  const placeOfDeliveryName =
    warehouseRes?.data?.find((w) => w?.id === INFO.placeOfDeliveryId)?.name ??
    null;

  const { data: currencyRes } = useGET(
    ACCOUNTING_API.GetDropdownForGlobalCurrencies,
    null,
    true
  );
  const currencyName =
    currencyRes?.data?.find((c) => c?.id === INFO.currencyId)?.currencyName ??
    null;

  // totalValue/grandTotal come directly from the API. There is no
  // otherCost/top-level discountAmount field in this API — shown as 0.00.
  const totalValue = parseFloat(INFO.totalValue) || 0;
  const otherCost = parseFloat(INFO.otherCost) || 0;
  const overallDiscount = parseFloat(INFO.discountAmount) || 0;
  const vatAmount = parseFloat(terms.vatAmount) || 0;
  const aitAmount = parseFloat(terms.aitAmount) || 0;
  const grandTotal = parseFloat(INFO.grandTotal) || 0;

  const amountInWords = grandTotal ? `${toWords.convert(grandTotal)}.` : '-';

  const termsList = TERMS_FIELDS.map(({ label, key, isAmount }) => {
    const raw = terms?.[key];
    if (raw === null || raw === undefined || raw === '') return null;
    return { label, value: isAmount ? amountFormatter(raw) : raw };
  }).filter(Boolean);

  const fileName = getFormattedFileName(INFO.poNo || 'Purchase-Order');

  const buildPdfContent = () => [
    { text: 'Purchase Order', style: 'header', alignment: 'center' },
    {
      columns: [
        [
          { text: `Purchased Order Reference : ${show(INFO.poNo)}` },
          { text: `Project Name : -` },
          { text: `Functional Head : -` },
          { text: `Cost Head : ${show(INFO.costHead)}` }
        ],
        [
          { text: `Requisition No : ${show(INFO.requisitionNo)}` },
          { text: `Date : ${dateRender(INFO.dateOrdered)}` },
          { text: `Approved Date : ${show(INFO.approvedBy)}` }
        ]
      ],
      margin: [0, 10, 0, 10]
    },
    {
      columns: [
        [
          { text: "Supplier's Information", bold: true },
          { text: `Company Name : ${show(supplierName)}` },
          { text: `Address : -` },
          { text: `Representative : -` },
          { text: `Contact Number : -` },
          { text: `Email Address : -` }
        ],
        [
          { text: 'Purchase Order Issuing Authority', bold: true },
          { text: `Company Name : -` },
          { text: `Address : -` },
          { text: `Representative : -` },
          { text: `Contact Number : -` },
          { text: `Email Address : -` }
        ]
      ],
      margin: [0, 0, 0, 10]
    },
    {
      table: {
        headerRows: 1,
        widths: ['auto', '*', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
        body: [
          [
            'Sl. No.',
            'Description',
            'Part No',
            'Unit',
            'Qty',
            'Unit Price',
            'Discount',
            'Total Price'
          ].map((t) => ({ text: t, bold: true })),
          ...items.map((item, index) => [
            index + 1,
            show(item.productName || item.description),
            '-',
            show(item.uomName),
            show(item.quantity),
            amountFormatter(item.unitPrice),
            amountFormatter(item.discountAmount),
            amountFormatter(item.subtotal)
          ])
        ]
      },
      margin: [0, 0, 0, 10]
    },
    {
      columns: [
        { text: '', width: '*' },
        {
          width: 'auto',
          table: {
            body: [
              ['Total Price', amountFormatter(totalValue)],
              ['Other Cost', amountFormatter(otherCost)],
              ['Discount', amountFormatter(overallDiscount)],
              ['VAT', amountFormatter(vatAmount)],
              ['AIT', amountFormatter(aitAmount)],
              [
                { text: 'Grand Total Price', bold: true },
                { text: amountFormatter(grandTotal), bold: true }
              ]
            ]
          },
          layout: 'noBorders'
        }
      ]
    },
    { text: `In Words : ${amountInWords}`, margin: [0, 10, 0, 10] },
    { text: 'Terms and Conditions', bold: true, margin: [0, 0, 0, 5] },
    {
      ol: termsList.map((row) => `${row.label} : ${row.value}`)
    }
  ];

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

  const handleExportExcel = () => {
    const mapped = items.map((item, index) => ({
      'Sl. No.': index + 1,
      Description: show(item.productName || item.description),
      'Part No': '-',
      Unit: show(item.uomName),
      Qty: show(item.quantity),
      'Unit Price': amountFormatter(item.unitPrice),
      Discount: amountFormatter(item.discountAmount),
      'Total Price': amountFormatter(item.subtotal)
    }));
    directExcelExport(mapped, fileName);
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
                  disabled={isLoading}>
                  <SiMicrosoftexcel className="fs-3" />
                </button>
              </CommonTooltip>
            </div>

            <div className="card-body">
              <div className={`bg-white p-4 ${styles['print-area']}`}>
             

                <table className="table mb-3">
                  <tbody>
                    <tr>
                      <td colSpan={2} className="text-center fw-bold">
                        Purchase Order
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="row mb-3">
                  <div className="col-6">
                    <div>Purchased Order Reference : {show(INFO.poNo)}</div>
                    <div>Project Name : -</div>
                    <div>Functional Head : -</div>
                    <div>Cost Head : {show(INFO.costHead)}</div>
                    <div>Requisition No : {show(INFO.requisitionNo)}</div>
                    <div>RFQ No : {show(INFO.rfqNo)}</div>
                  </div>
                  <div className="col-6">
                    <div>Date : {dateRender(INFO.dateOrdered)}</div>
                    <div>Approved Date : {show(INFO.approvedBy)}</div>
                    <div>
                      Expected Arrival Date :{' '}
                      {dateRender(INFO.expectedArrivalDate)}
                    </div>
                    <div>Status : {show(INFO.statusName)}</div>
                    <div>Supplier : {show(supplierName)}</div>
                    <div>Place of Delivery : {show(placeOfDeliveryName)}</div>
                    <div>Currency : {show(currencyName)}</div>
                    <div>Budget Balance : {amountFormatter(INFO.budgetBalance)}</div>
                  </div>
                </div>

                <table className="table mb-3">
                  <thead>
                    <tr>
                      <th className="text-center" colSpan={1}>
                        Supplier's Information
                      </th>
                      <th className="text-center" colSpan={1}>
                        Purchase Order Issuing Authority
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Company Name : {show(supplierName)}</td>
                      <td>Company Name : -</td>
                    </tr>
                    <tr>
                      <td>Address : -</td>
                      <td>Address : -</td>
                    </tr>
                    <tr>
                      <td>Representative : -</td>
                      <td>Representative : -</td>
                    </tr>
                    <tr>
                      <td>Contact Number : -</td>
                      <td>Contact Number : -</td>
                    </tr>
                    <tr>
                      <td>Email Address : -</td>
                      <td>Email Address : -</td>
                    </tr>
                  </tbody>
                </table>

                <table className="table mb-3">
                  <thead>
                    <tr>
                      <th className="text-center" colSpan={8}>
                        Supply of Items
                      </th>
                    </tr>
                    <tr>
                      <th>Sl. No.</th>
                      <th>Description</th>
                      <th>Part No</th>
                      <th>Unit</th>
                      <th className="text-end">Qty</th>
                      <th className="text-end">Unit Price</th>
                      <th className="text-end">Discount</th>
                      <th className="text-end">Total Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length ? (
                      items.map((item, index) => (
                        <tr key={item.id || index}>
                          <td>{index + 1}</td>
                          <td>{show(item.productName || item.description)}</td>
                          <td>-</td>
                          <td>{show(item.uomName)}</td>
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

                <table className="table mb-3">
                  <thead>
                    <tr>
                      <th className="text-center">Terms and Conditions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {termsList.length ? (
                      termsList.map((row, index) => (
                        <tr key={row.label}>
                          <td>
                            {index + 1}. {row.label} : {row.value}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="text-center">-</td>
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
                    <div>-</div>
                    <div>-</div>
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

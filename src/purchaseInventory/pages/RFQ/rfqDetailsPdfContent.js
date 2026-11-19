// --- @accounting module ---
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import { format } from '@/shared/utils/dateFns';

// --- local ---
import { RFQ_QUOTATION_REQUIREMENTS } from './rfqDetails.constants';

const show = (value) => (value === 0 || value ? value : '-');
const dateRender = (value) =>
  value ? format(new Date(value), 'dd-MMM-yyyy') : '-';

// Rich-text details -> plain text (the PDF has no HTML renderer).
const htmlToText = (html) => {
  if (!html) return '-';
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent?.trim() || '-';
};

const BORDER = {
  hLineColor: () => '#444',
  vLineColor: () => '#444',
  hLineWidth: () => 0.7,
  vLineWidth: () => 0.7
};

const headCell = (text, alignment = 'center') => ({
  text,
  bold: true,
  alignment,
  fillColor: '#f0f0f0'
});

const infoLines = (rows) =>
  rows.map(([label, value]) => ({
    columns: [
      { text: label, bold: true, width: 110 },
      { text: `: ${show(value)}`, width: '*' }
    ],
    margin: [0, 1]
  }));

export const buildRfqPdfContent = (INFO) => {
  const items = INFO?.items ?? [];

  return [
    { text: 'RFQ', style: 'header', alignment: 'center' },
    {
      columns: [
        infoLines([
          ['Requisition No', INFO?.requisitionNos],
          ['Branch', INFO?.branchName],
          ['Department', INFO?.departmentName],
          ['Purpose', INFO?.purposeName],
          ['Status', INFO?.statusName],
          ['Ordering Date', dateRender(INFO?.orderingDate)],
          ['Total Est. Amount', amountFormatter(INFO?.totalEstAmount)],
          [
            'Quotes Received',
            `${INFO?.quotesReceived ?? 0} of ${INFO?.suppliers?.length ?? 0}`
          ],
          ['CS No', INFO?.csNo],
          ['Sent By', INFO?.sentByName],
          ['Sent Date', dateRender(INFO?.sentDate)],
          ['Closed By', INFO?.closedByName],
          ['Closed Date', dateRender(INFO?.closedDate)],
          ['Close Reason', INFO?.closeReason]
        ]),
        infoLines([
          ['RFQ No', INFO?.rfqNo],
          ['Subject', INFO?.subject],
          [
            'Vendor(s)',
            (INFO?.suppliers ?? []).map((s) => s?.supplierName).join(', ')
          ],
          ['Delivery Location', INFO?.deliveryWarehouseName],
          ['RFQ Date', dateRender(INFO?.rfqDate)],
          [
            'Quotation Submission End Date',
            dateRender(INFO?.submissionDeadline)
          ],
          ['Delivery Date', dateRender(INFO?.deliveryDate)],
          ['Currency', INFO?.currencyCode]
        ])
      ],
      margin: [0, 6, 0, 10]
    },
    {
      table: {
        headerRows: 1,
        widths: [28, '*', '*', 36, 44, 46, 52, 70],
        body: [
          [
            headCell('Sl. No'),
            headCell('Item Name'),
            headCell('Specification With Brand & Origin'),
            headCell('Unit'),
            headCell('Required Qty'),
            headCell('Unit Price'),
            headCell('Total Amount'),
            headCell('Remarks')
          ],
          ...items.map((item, index) => [
            { text: String(item?.slNo ?? index + 1), alignment: 'center' },
            [item?.itemCode, item?.productName].filter(Boolean).join(' · ') ||
              '-',
            show(item?.description),
            { text: show(item?.uomName), alignment: 'center' },
            { text: amountFormatter(item?.quantity), alignment: 'right' },
            { text: amountFormatter(item?.estUnitPrice), alignment: 'right' },
            { text: amountFormatter(item?.estAmount), alignment: 'right' },
            show(item?.remarks)
          ])
        ]
      },
      layout: BORDER,
      margin: [0, 0, 0, 10]
    },
    {
      table: {
        headerRows: 1,
        widths: [50, '*', '*', 40, 70],
        body: [
          [
            headCell('Vendor Code'),
            headCell('Vendor Name'),
            headCell('Email'),
            headCell('Email Sent'),
            headCell('Email Sent Date')
          ],
          ...(INFO?.suppliers?.length
            ? INFO.suppliers.map((vendor) => [
                show(vendor?.supplierCode),
                show(vendor?.supplierName),
                show(vendor?.supplierEmail),
                {
                  text: vendor?.isEmailSent ? 'Yes' : 'No',
                  alignment: 'center'
                },
                dateRender(vendor?.emailSentDate)
              ])
            : [
                [
                  { text: 'No vendors', colSpan: 5, alignment: 'center' },
                  {},
                  {},
                  {},
                  {}
                ]
              ])
        ]
      },
      layout: BORDER,
      margin: [0, 0, 0, 10]
    },
    { text: 'Details', bold: true, margin: [0, 4, 0, 2] },
    { text: htmlToText(INFO?.details), margin: [0, 0, 0, 10] },
    {
      table: {
        widths: [16, '*'],
        body: [
          [
            {
              text: 'Please mention following information clearly in your quotation :',
              bold: true,
              colSpan: 2,
              fillColor: '#f0f0f0'
            },
            {}
          ],
          ...RFQ_QUOTATION_REQUIREMENTS.map((text, index) => [
            `${index + 1}.`,
            text
          ])
        ]
      },
      layout: BORDER
    }
  ];
};

import { format } from '@/shared/utils/dateFns';

import amountFormatter from '@accounting/utils/other-text';

// Show '-' for null/undefined/empty values (0 is a valid value, not "empty").
const show = (value) => (value === 0 || value ? value : '-');

const dateRender = (value) =>
  value ? format(new Date(value), 'dd/MM/yyyy') : '-';

// Matches PurchaseOrderDetails.module.css's `.section-header` (#f0f0f0) and
// `1px solid #000` table borders, so the PDF/print output reads identically
// to the on-screen page.
const SECTION_HEADER_BG = '#f0f0f0';
const BORDER_LAYOUT = {
  hLineColor: () => '#000',
  vLineColor: () => '#000',
  hLineWidth: () => 1,
  vLineWidth: () => 1
};

const sectionHeaderCell = (text, colSpan = 1) => ({
  text,
  bold: true,
  alignment: 'center',
  fillColor: SECTION_HEADER_BG,
  colSpan
});

const columnHeaderCell = (text, alignment = 'left') => ({
  text,
  bold: true,
  alignment,
  fillColor: SECTION_HEADER_BG
});

const rightCell = (text, extra = {}) => ({ text, alignment: 'right', ...extra });

const filler = (n) => Array.from({ length: n }, () => ({}));

const totalsRow = (label, value, extra = {}) => [
  { text: label, colSpan: 7, alignment: 'right', ...extra },
  ...filler(6),
  rightCell(value, extra)
];

export const buildPurchaseOrderPdfContent = ({
  INFO,
  items,
  supplier = {},
  issuingAuthority = {},
  termsList = [],
  totalValue,
  otherCost,
  overallDiscount,
  vatAmount,
  aitAmount,
  grandTotal,
  amountInWords
}) => [
  { text: 'Purchase Order', style: 'header', alignment: 'center' },
  {
    columns: [
      [
        { text: `Purchased Order Reference : ${show(INFO.poNo)}` },
        { text: `Cost Head : ${show(INFO.costHead)}` },
        { text: `Requisition No : ${show(INFO.requisitionNo)}` },
        { text: `RFQ No : ${show(INFO.rfqNo)}` },
        { text: `Delivery Address : ${show(INFO.deliveryAddress)}` },
        { text: `Remarks : ${show(INFO.remarks)}` }
      ],
      [
        { text: `Date : ${dateRender(INFO.dateOrdered)}` },
        {
          text: `Expected Arrival Date : ${dateRender(INFO.expectedArrivalDate)}`
        },
        { text: `Status : ${show(INFO.statusName)}` },
        { text: `Place of Delivery : ${show(INFO.placeOfDelivery)}` },
        { text: `Currency : ${show(INFO.currencyName)}` },
        { text: `Budget Balance : ${amountFormatter(INFO.budgetBalance)}` }
      ]
    ],
    margin: [0, 10, 0, 10]
  },
  // Supplier's Information / Purchase Order Issuing Authority - bordered
  // two-column table with a gray section-header row, same as the on-screen table.
  {
    table: {
      widths: ['*', '*'],
      body: [
        [
          sectionHeaderCell("Supplier's Information"),
          sectionHeaderCell('Purchase Order Issuing Authority')
        ],
        [
          `Company Name : ${show(supplier.companyName)}`,
          `Company Name : ${show(issuingAuthority.companyName)}`
        ],
        [
          `Address : ${show(supplier.address)}`,
          `Address : ${show(issuingAuthority.address)}`
        ],
        [
          `Representative : ${show(supplier.representative)}`,
          `Representative : ${show(issuingAuthority.representative)}`
        ],
        [
          `Contact Number : ${show(supplier.contactNumber)}`,
          `Contact Number : ${show(issuingAuthority.contactNumber)}`
        ],
        [
          `Email Address : ${show(supplier.email)}`,
          `Email Address : ${show(issuingAuthority.email)}`
        ]
      ]
    },
    layout: BORDER_LAYOUT,
    margin: [0, 0, 0, 10]
  },
  // Supply of Items - section header spanning all columns, column headers,
  // item rows and the totals rows all inside ONE bordered table, matching
  // the on-screen table exactly (totals are part of the same table there too).
  {
    table: {
      headerRows: 2,
      widths: ['auto', '*', '*', 'auto', 'auto', 'auto', 'auto', 'auto'],
      body: [
        [sectionHeaderCell('Supply of Items', 8), ...filler(7)],
        [
          columnHeaderCell('Sl. No.'),
          columnHeaderCell('Product Name'),
          columnHeaderCell('Description'),
          columnHeaderCell('Unit'),
          columnHeaderCell('Qty', 'right'),
          columnHeaderCell('Unit Price', 'right'),
          columnHeaderCell('Discount', 'right'),
          columnHeaderCell('Total Price', 'right')
        ],
        ...(items.length
          ? items.map((item, index) => [
              index + 1,
              show(item.productName),
              show(item.description),
              show(item.unit),
              rightCell(show(item.quantity)),
              rightCell(amountFormatter(item.unitPrice)),
              rightCell(amountFormatter(item.discountAmount)),
              rightCell(amountFormatter(item.subtotal))
            ])
          : [[{ text: 'No items', colSpan: 8, alignment: 'center' }, ...filler(7)]]),
        totalsRow('Total Price', amountFormatter(totalValue)),
        totalsRow('Other Cost', amountFormatter(otherCost)),
        totalsRow('Discount', amountFormatter(overallDiscount)),
        totalsRow('VAT', amountFormatter(vatAmount)),
        totalsRow('AIT', amountFormatter(aitAmount)),
        totalsRow('Grand Total Price', amountFormatter(grandTotal), { bold: true })
      ]
    },
    layout: BORDER_LAYOUT,
    margin: [0, 0, 0, 10]
  },
  { text: `In Words : ${amountInWords}`, margin: [0, 0, 0, 10] },
  // Terms and Conditions - section header spanning all columns, same
  // 3%/14%/83%-equivalent column widths and '-' placeholder as the on-screen table.
  {
    table: {
      headerRows: 1,
      widths: [20, 110, '*'],
      body: [
        [sectionHeaderCell('Terms and Conditions', 3), ...filler(2)],
        ...(termsList.length
          ? termsList.map((row, index) => [index + 1, row.label, row.value])
          : [[{ text: '-', colSpan: 3, alignment: 'center' }, ...filler(2)]])
      ]
    },
    layout: BORDER_LAYOUT,
    margin: [0, 0, 0, 10]
  },
  {
    columns: [
      {
        text: '*This is a software generated document. No signature is required.*',
        width: '*'
      },
      {
        width: 'auto',
        alignment: 'right',
        stack: [
          { text: show(issuingAuthority.companyName) },
          { text: show(issuingAuthority.address) }
        ]
      }
    ],
    margin: [0, 20, 0, 5]
  },
  {
    columns: [
      {
        text: `Print Date : ${format(new Date(), 'M/d/yyyy, h:mm:ss a')}`,
        width: '*'
      },
      { text: 'Page 1 of 1', width: 'auto', alignment: 'right' }
    ]
  }
];

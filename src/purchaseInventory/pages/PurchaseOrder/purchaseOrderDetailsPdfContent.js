import { format } from 'date-fns';

import amountFormatter from '../../../accounting/utils/other-text';

// Show '-' for null/undefined/empty values (0 is a valid value, not "empty").
const show = (value) => (value === 0 || value ? value : '-');

const dateRender = (value) => (value ? format(new Date(value), 'dd/MM/yyyy') : '-');

export const buildPurchaseOrderPdfContent = ({
  INFO,
  items,
  termsList,
  supplierName,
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
      widths: ['auto', '*', '*', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
      body: [
        [
          'Sl. No.',
          'Product Name',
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
          show(item.productName),
          show(item.description),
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

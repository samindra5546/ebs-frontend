import { format } from 'date-fns';

import amountFormatter from '@accounting/utils/other-text';

// Show '-' for null/undefined/empty values (0 is a valid value, not "empty").
const show = (value) => (value === 0 || value ? value : '-');

const dateRender = (value) =>
  value ? format(new Date(value), 'dd/MM/yyyy') : '-';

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
  {
    columns: [
      [
        { text: "Supplier's Information", bold: true },
        { text: `Company Name : ${show(supplier.companyName)}` },
        { text: `Address : ${show(supplier.address)}` },
        { text: `Representative : ${show(supplier.representative)}` },
        { text: `Contact Number : ${show(supplier.contactNumber)}` },
        { text: `Email Address : ${show(supplier.email)}` }
      ],
      [
        { text: 'Purchase Order Issuing Authority', bold: true },
        { text: `Company Name : ${show(issuingAuthority.companyName)}` },
        { text: `Address : ${show(issuingAuthority.address)}` },
        { text: `Representative : ${show(issuingAuthority.representative)}` },
        { text: `Contact Number : ${show(issuingAuthority.contactNumber)}` },
        { text: `Email Address : ${show(issuingAuthority.email)}` }
      ]
    ],
    margin: [0, 0, 0, 10]
  },
  {
    table: {
      headerRows: 1,
      widths: ['auto', '*', '*', 'auto', 'auto', 'auto', 'auto', 'auto'],
      body: [
        [
          'Sl. No.',
          'Product Name',
          'Description',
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
          show(item.unit),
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
            [`VAT`, amountFormatter(vatAmount)],
            [`AIT`, amountFormatter(aitAmount)],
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
    table: {
      widths: [20, 110, '*'],
      body: termsList.map((row, index) => [index + 1, row.label, row.value])
    }
  }
];

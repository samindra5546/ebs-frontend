// --- other modules ---
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  buildInfoColumns,
  buildRejection,
  buildTermsList,
  buildTotalsRows,
  itemDescription,
  show
} from './purchaseOrderDetails.constants';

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

const filler = (count) => Array.from({ length: count }, () => ({}));

const infoLines = (rows) =>
  rows.map(([label, value]) => ({
    columns: [
      { text: label, bold: true, width: 110 },
      { text: `: ${value}`, width: '*' }
    ],
    margin: [0, 1]
  }));

export const buildPurchaseOrderPdfContent = (INFO = {}) => {
  const items = INFO.items ?? [];
  const info = buildInfoColumns(INFO);
  const totalsRows = buildTotalsRows(INFO);
  const termsList = buildTermsList(INFO.terms ?? {});
  const rejection = buildRejection(INFO);

  return [
    { text: 'Purchase Order', style: 'header', alignment: 'center' },
    {
      columns: [infoLines(info.left), infoLines(info.right)],
      margin: [0, 6, 0, 10]
    },
    {
      table: {
        headerRows: 1,
        widths: [28, '*', 60, 60, 60, 70],
        body: [
          [
            headCell('Sl. No'),
            headCell('Item'),
            headCell('Qty'),
            headCell('Unit Price'),
            headCell('Discount'),
            headCell('Subtotal')
          ],
          ...(items.length
            ? items.map((item, index) => [
                { text: String(item?.slNo ?? index + 1), alignment: 'center' },
                [show(item?.productName), itemDescription(item)]
                  .filter(Boolean)
                  .join('\n'),
                {
                  text: `${amountFormatter(item?.quantity)} ${item?.unit ?? ''}`.trim(),
                  alignment: 'right'
                },
                { text: amountFormatter(item?.unitPrice), alignment: 'right' },
                {
                  text: amountFormatter(item?.discountAmount),
                  alignment: 'right'
                },
                { text: amountFormatter(item?.subtotal), alignment: 'right' }
              ])
            : [
                [
                  { text: 'No items', colSpan: 6, alignment: 'center' },
                  ...filler(5)
                ]
              ]),
          ...totalsRows.map(({ label, value, bold }) => [
            { text: label, colSpan: 5, alignment: 'right', bold: !!bold },
            ...filler(4),
            { text: amountFormatter(value), alignment: 'right', bold: !!bold }
          ])
        ]
      },
      layout: BORDER,
      margin: [0, 0, 0, 6]
    },
    {
      text: `In Words : ${show(INFO.amountInWords)}`,
      margin: [0, 0, 0, 10]
    },
    {
      table: {
        headerRows: 1,
        widths: [28, 120, '*'],
        body: [
          [
            headCell('Sl. No'),
            headCell('Terms & Condition'),
            headCell('Details')
          ],
          ...(termsList.length
            ? termsList.map((row, index) => [
                { text: String(index + 1), alignment: 'center' },
                row.label,
                String(row.value)
              ])
            : [[{ text: '-', colSpan: 3, alignment: 'center' }, ...filler(2)]])
        ]
      },
      layout: BORDER,
      margin: [0, 0, 0, 10]
    },
    { text: 'Remarks', bold: true, margin: [0, 0, 0, 2] },
    { text: show(INFO.remarks), margin: [0, 0, 0, 10] },
    ...(rejection
      ? [
          {
            table: {
              widths: ['*'],
              body: [
                [{ ...headCell(rejection.title, 'left'), color: '#c62828' }],
                [rejection.reason]
              ]
            },
            layout: BORDER
          }
        ]
      : [])
  ];
};

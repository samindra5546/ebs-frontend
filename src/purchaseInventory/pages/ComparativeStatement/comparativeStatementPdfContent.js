// --- @accounting module ---
import amountFormatter from '@accounting/utils/other-text';

// --- @purchaseInventory module ---
import { toNumber } from '@purchaseInventory/Utils/documentFormHelpers';

// --- local ---
import {
  formatViewDate,
  getTermRows
} from './comparativeStatementEntry.constants';

/**
 * pdfmake content of the Comparative Statement view, in the same shape as the
 * RFQ details PDF (`RFQ/rfqDetailsPdfContent.js`): the company letterhead comes
 * from `createDocDef`, this is only the body.
 */

const BORDER = {
  hLineColor: () => '#444',
  vLineColor: () => '#444',
  hLineWidth: () => 0.7,
  vLineWidth: () => 0.7
};

const AWARDED_FILL = '#d6efd8';

const headCell = (text, alignment = 'center') => ({
  text,
  bold: true,
  alignment,
  fillColor: '#f0f0f0'
});

const show = (value) => (value === 0 || value ? value : '-');
const amount = (value) => amountFormatter(toNumber(value));

const isEmptyValue = (value) =>
  value === null ||
  value === undefined ||
  String(value).trim() === '' ||
  value === '-';

const infoLines = (rows) =>
  rows
    .filter(([, value]) => !isEmptyValue(value))
    .map(([label, value]) => ({
      columns: [
        { text: label, bold: true, width: 110 },
        { text: `: ${value}`, width: '*' }
      ],
      margin: [0, 1]
    }));

export const buildCsPdfContent = ({ cs, view, summary, totalLines, prNo }) => {
  const currency = cs?.currencyCode;
  const { vendors, lines } = view;

  const content = [
    { text: 'Comparative Statement', style: 'header', alignment: 'center' },
    {
      columns: [
        infoLines([
          ['CS No', cs?.csNo],
          ['RFQ No', cs?.rfqNo],
          ['PR No', prNo],
          ['Subject', cs?.rfqSubject],
          ['Status', cs?.statusName]
        ]),
        infoLines([
          ['Branch', cs?.branchName],
          ['Purpose', cs?.purposeName],
          ['Selection', cs?.selectionModeName],
          ['CS Date', formatViewDate(cs?.csDate)],
          [
            'Submitted By',
            [cs?.submittedByName, formatViewDate(cs?.submittedDate)]
              .filter(Boolean)
              .join(' · ')
          ],
          ['Awarded Total', `${currency} ${amount(cs?.totalAmount)}`]
        ])
      ],
      margin: [0, 6, 0, 10]
    },

    { text: 'Award Summary', bold: true, margin: [0, 4, 0, 2] },
    {
      table: {
        headerRows: 1,
        widths: ['*', '*', 50, 80],
        body: [
          [
            headCell('Vendor', 'left'),
            headCell('Quotation', 'left'),
            headCell('Items'),
            headCell('Amount', 'right')
          ],
          ...summary.map((row) => [
            show(row.supplierName),
            show(row.quotationNo),
            { text: `${row.items} / ${totalLines}`, alignment: 'center' },
            { text: amount(row.amount), alignment: 'right' }
          ]),
          [
            { text: 'Total', bold: true, colSpan: 3, alignment: 'right' },
            {},
            {},
            {
              text: `${currency} ${amount(cs?.totalAmount)}`,
              bold: true,
              alignment: 'right'
            }
          ]
        ]
      },
      layout: BORDER,
      margin: [0, 0, 0, 10]
    },

    { text: 'Awarded Items', bold: true, margin: [0, 4, 0, 2] },
    {
      table: {
        headerRows: 1,
        widths: [24, '*', '*', 52, 50, 60, '*'],
        body: [
          [
            headCell('#'),
            headCell('Item', 'left'),
            headCell('Vendor', 'left'),
            headCell('Qty'),
            headCell('Rate', 'right'),
            headCell('Amount', 'right'),
            headCell('Remarks', 'left')
          ],
          ...(cs?.items ?? []).map((item, index) => [
            { text: String(item?.slNo ?? index + 1), alignment: 'center' },
            [item?.productName, item?.itemCode && `(${item.itemCode})`]
              .filter(Boolean)
              .join(' '),
            [item?.supplierName, item?.quotationNo].filter(Boolean).join(' · '),
            {
              text: `${amount(item?.quantity)} ${item?.uomName ?? ''}`.trim(),
              alignment: 'center'
            },
            { text: amount(item?.rate), alignment: 'right' },
            { text: amount(item?.amount), alignment: 'right' },
            show(item?.remarks)
          ])
        ]
      },
      layout: BORDER,
      margin: [0, 0, 0, 10]
    }
  ];

  if (lines.length > 0) {
    content.push(
      {
        text: 'Item-wise Comparison (awarded rate highlighted)',
        bold: true,
        margin: [0, 4, 0, 2]
      },
      {
        table: {
          headerRows: 1,
          widths: [24, '*', 58, ...vendors.map(() => '*')],
          body: [
            [
              headCell('#'),
              headCell('Item', 'left'),
              headCell('Qty'),
              ...vendors.map((vendor) => headCell(vendor.supplierName, 'right'))
            ],
            ...lines.map((line) => [
              { text: String(line.slNo), alignment: 'center' },
              show(line.productName),
              {
                text: `${amount(line.rfqQuantity)} ${line.uomName ?? ''}`.trim(),
                alignment: 'center'
              },
              ...line.cells.map(({ offer, isAwarded }) => ({
                text: offer ? amount(offer.unitPrice) : '-',
                alignment: 'right',
                bold: isAwarded,
                ...(isAwarded ? { fillColor: AWARDED_FILL } : {})
              }))
            ]),
            [
              {
                text: 'Quoted Total',
                bold: true,
                colSpan: 3,
                alignment: 'right'
              },
              {},
              {},
              ...vendors.map((vendor) => ({
                text: amount(vendor.totalAmount),
                bold: true,
                alignment: 'right'
              }))
            ]
          ]
        },
        layout: BORDER,
        margin: [0, 0, 0, 10]
      }
    );
  }

  if (vendors.length > 0) {
    content.push(
      { text: 'Key Terms', bold: true, margin: [0, 4, 0, 2] },
      {
        table: {
          headerRows: 1,
          widths: [110, ...vendors.map(() => '*')],
          body: [
            [
              headCell('Term', 'left'),
              ...vendors.map((vendor) => headCell(vendor.supplierName, 'left'))
            ],
            ...getTermRows(currency).map((row) => [
              row.label,
              ...vendors.map((vendor) => row.value(vendor))
            ])
          ]
        },
        layout: BORDER,
        margin: [0, 0, 0, 10]
      }
    );
  }

  content.push(
    { text: 'Recommendation', bold: true, margin: [0, 4, 0, 2] },
    { text: show(cs?.recommendation), margin: [0, 0, 0, 8] }
  );

  if (!isEmptyValue(cs?.approverRemarks) || cs?.decidedByName) {
    content.push({
      text: [
        {
          text: `${cs?.statusName} by ${cs?.decidedByName || '-'} ${formatViewDate(cs?.decidedDate)}`,
          bold: true
        },
        cs?.approverRemarks ? `\n${cs.approverRemarks}` : ''
      ]
    });
  }

  return content;
};

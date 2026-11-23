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
 * pdfmake content of the Comparative Statement view. It mirrors the on-screen
 * page (ComparativeStatementView.jsx + its CSS module): eyebrow / title / subline
 * with a status pill, a facts grid between two rules, then sections whose tables
 * have row lines only, muted unfilled headers and green for the awarded / lowest
 * rates. The company letterhead comes from `createDocDef`; this is only the body.
 */

const MUTED = '#6c757d';
const RULE = '#dee2e6';
const GREEN = '#198754';
const AWARDED_FILL = '#e3f1ea';
const FACT_COLUMNS = 4;

// Row lines only: none above the header, none under the last row, no columns.
const rowLines = (pad) => ({
  hLineColor: () => RULE,
  hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 0 : 0.7),
  vLineWidth: () => 0,
  paddingLeft: () => 5,
  paddingRight: () => 5,
  paddingTop: () => pad,
  paddingBottom: () => pad
});

/**
 * The statement is meant to print on ONE A4 page, so the base font shrinks with
 * the number of table rows (8pt for a short one, 5.5pt at the floor).
 */
export const getCsPdfFontSize = ({ cs, view, summary }) => {
  const rows =
    summary.length +
    (cs?.items ?? []).length +
    view.lines.length +
    (view.vendors.length ? getTermRows(cs?.currencyCode).length : 0);
  return Math.max(5.5, Math.min(8, 8 - (rows - 16) * 0.2));
};

const PILL_TONES = {
  green: { fill: '#d1e7dd', color: GREEN },
  orange: { fill: '#fff3cd', color: '#664d03' },
  red: { fill: '#f8d7da', color: '#b02a37' },
  neutral: { fill: '#e9ecef', color: '#212529' }
};

const pillTone = (statusName) => {
  const name = String(statusName ?? '').toLowerCase();
  if (name === 'approved') return 'green';
  if (name === 'rejected') return 'red';
  if (name.includes('pending') || name.includes('await')) return 'orange';
  return 'neutral';
};

const headCell = (text, alignment = 'left') => ({
  text,
  alignment,
  color: MUTED
});

const sectionTitle = (text) => ({
  text,
  bold: true,
  fontSize: 9,
  margin: [0, 8, 0, 3]
});

const show = (value) => (value === 0 || value ? value : '-');
const amount = (value) => amountFormatter(toNumber(value));
const muted = (text) => ({ text, color: MUTED });

const isEmptyValue = (value) =>
  value === null ||
  value === undefined ||
  String(value).trim() === '' ||
  value === '-';

const dataTable = (widths, body, pad = 2.5) => ({
  table: { headerRows: 1, widths, body },
  layout: rowLines(pad)
});

const buildFacts = (facts) => {
  const rows = [];
  for (let i = 0; i < facts.length; i += FACT_COLUMNS) {
    const chunk = facts.slice(i, i + FACT_COLUMNS);
    while (chunk.length < FACT_COLUMNS) chunk.push(['', '']);
    rows.push(
      chunk.map(([label, value]) => ({
        stack: [
          { text: label, color: MUTED, fontSize: 7 },
          { text: isEmptyValue(value) ? '-' : String(value), bold: true }
        ],
        margin: [0, 0, 0, 6]
      }))
    );
  }
  return {
    table: { widths: Array(FACT_COLUMNS).fill('*'), body: rows },
    layout: {
      hLineColor: () => RULE,
      hLineWidth: (i, node) =>
        i === 0 || i === node.table.body.length ? 0.7 : 0,
      vLineWidth: () => 0,
      paddingLeft: () => 0,
      paddingRight: () => 8,
      paddingTop: (i) => (i === 0 ? 8 : 0),
      paddingBottom: () => 2
    },
    margin: [0, 10, 0, 0]
  };
};

export const buildCsPdfContent = ({
  cs,
  view,
  summary,
  totalLines,
  prNo,
  vendorCount = 0
}) => {
  const currency = cs?.currencyCode;
  const { vendors, lines } = view;
  const tone = PILL_TONES[pillTone(cs?.statusName)];
  const isRejected = String(cs?.statusName ?? '').toLowerCase() === 'rejected';

  const content = [
    {
      columns: [
        {
          width: '*',
          stack: [
            {
              text: 'COMPARATIVE STATEMENT',
              color: MUTED,
              bold: true,
              fontSize: 7,
              characterSpacing: 0.6
            },
            {
              text: show(cs?.rfqSubject),
              bold: true,
              fontSize: 14,
              margin: [0, 2, 0, 2]
            },
            {
              text: [cs?.csNo, cs?.rfqNo, prNo].filter(Boolean).join(' · '),
              color: MUTED,
              fontSize: 8.5
            }
          ]
        },
        {
          width: 'auto',
          table: {
            body: [
              [
                {
                  text: show(cs?.statusName),
                  bold: true,
                  color: tone.color,
                  fillColor: tone.fill,
                  fontSize: 8
                }
              ]
            ]
          },
          layout: {
            hLineWidth: () => 0,
            vLineWidth: () => 0,
            paddingLeft: () => 10,
            paddingRight: () => 10,
            paddingTop: () => 3,
            paddingBottom: () => 3
          }
        }
      ]
    },

    buildFacts([
      ['Branch', cs?.branchName],
      ['Purpose', cs?.purposeName],
      ['Selection', cs?.selectionModeName],
      ['Currency', currency],
      [
        'Quotes Received',
        vendorCount ? `${vendors.length} of ${vendorCount} vendors` : '-'
      ],
      ['Awarded Total', `${currency} ${amount(cs?.totalAmount)}`],
      ['CS Date', formatViewDate(cs?.csDate)],
      [
        'Submitted By',
        [cs?.submittedByName, formatViewDate(cs?.submittedDate)]
          .filter(Boolean)
          .join(' · ')
      ],
      ...(cs?.displayCurrencyCode && cs.displayCurrencyCode !== currency
        ? [['Display Currency', cs.displayCurrencyCode]]
        : [])
    ]),

    sectionTitle('Award Summary'),
    dataTable(
      ['*', '*', 50, 90],
      [
        [
          headCell('Vendor'),
          headCell('Quotation'),
          headCell('Items', 'center'),
          headCell('Amount', 'right')
        ],
        ...summary.map((row) => [
          { text: show(row.supplierName), bold: true },
          muted(show(row.quotationNo)),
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
    )
  ];

  if ((cs?.items ?? []).length > 0) {
    content.push(
      sectionTitle('Awarded Items'),
      dataTable(
        [20, '*', '*', 56, 46, 56, '*'],
        [
          [
            headCell('#'),
            headCell('Item'),
            headCell('Vendor'),
            headCell('Qty', 'center'),
            headCell('Rate', 'right'),
            headCell('Amount', 'right'),
            headCell('Remarks')
          ],
          ...cs.items.map((item, index) => [
            muted(String(item?.slNo ?? index + 1)),
            {
              text: [
                { text: show(item?.productName) },
                item?.itemCode
                  ? { text: ` (${item.itemCode})`, color: MUTED }
                  : ''
              ]
            },
            {
              text: [
                { text: show(item?.supplierName) },
                item?.quotationNo
                  ? { text: ` · ${item.quotationNo}`, color: MUTED }
                  : ''
              ]
            },
            {
              text: `${amount(item?.quantity)} ${item?.uomName ?? ''}`.trim(),
              alignment: 'center'
            },
            { text: amount(item?.rate), alignment: 'right' },
            { text: amount(item?.amount), alignment: 'right' },
            muted(isEmptyValue(item?.remarks) ? '-' : item.remarks)
          ])
        ]
      )
    );
  }

  if (lines.length > 0) {
    content.push(
      {
        columns: [
          { ...sectionTitle('Item-wise Comparison'), width: '*' },
          {
            text: 'Green fill: selected  ·  green text: lowest rate',
            color: MUTED,
            fontSize: 7,
            alignment: 'right',
            width: 'auto',
            margin: [0, 10, 0, 0]
          }
        ]
      },
      dataTable(
        [20, '*', 56, ...vendors.map(() => '*')],
        [
          [
            headCell('#'),
            headCell('Item'),
            headCell('Qty', 'center'),
            ...vendors.map((vendor) => headCell(vendor.supplierName, 'right'))
          ],
          ...lines.map((line) => [
            muted(String(line.slNo)),
            show(line.productName),
            {
              text: `${amount(line.rfqQuantity)} ${line.uomName ?? ''}`.trim(),
              alignment: 'center'
            },
            ...line.cells.map(({ offer, isAwarded }) => ({
              text: offer ? amount(offer.unitPrice) : '-',
              alignment: 'right',
              ...(isAwarded
                ? { bold: true, color: GREEN, fillColor: AWARDED_FILL }
                : offer?.isLowest
                  ? { bold: true, color: GREEN }
                  : {})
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
              alignment: 'right',
              ...(vendor.isLowestTotal ? { color: GREEN } : {})
            }))
          ]
        ]
      )
    );
  }

  if (vendors.length > 0) {
    content.push(
      sectionTitle('Key Terms'),
      dataTable(
        [110, ...vendors.map(() => '*')],
        [
          [
            headCell('Term'),
            ...vendors.map((vendor) => headCell(vendor.supplierName))
          ],
          ...getTermRows(currency).map((row) => [
            muted(row.label),
            ...vendors.map((vendor) => row.value(vendor))
          ])
        ]
      )
    );
  }

  content.push(sectionTitle('Recommendation'), {
    text: show(cs?.recommendation)
  });

  if (!isEmptyValue(cs?.approverRemarks) || cs?.decidedByName) {
    const noticeColor = isRejected ? '#b02a37' : GREEN;
    content.push({
      margin: [0, 8, 0, 0],
      table: {
        widths: ['*'],
        body: [
          [
            {
              fillColor: isRejected ? '#f8d7da' : '#d1e7dd',
              stack: [
                {
                  text: [cs?.statusName, 'by', cs?.decidedByName || '-']
                    .join(' ')
                    .concat(
                      cs?.decidedDate
                        ? ` · ${formatViewDate(cs.decidedDate)}`
                        : ''
                    ),
                  bold: true,
                  color: noticeColor
                },
                ...(cs?.approverRemarks
                  ? [{ text: cs.approverRemarks, margin: [0, 2, 0, 0] }]
                  : [])
              ]
            }
          ]
        ]
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingLeft: () => 10,
        paddingRight: () => 10,
        paddingTop: () => 6,
        paddingBottom: () => 6
      }
    });
  }

  return content;
};

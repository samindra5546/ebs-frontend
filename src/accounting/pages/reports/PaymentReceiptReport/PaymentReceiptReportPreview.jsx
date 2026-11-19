// --- third-party packages ---
import { useCallback, useMemo, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { Col, Row } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useGET from '@accounting/hooks/use-get.hook';
import {
  resolveDisplayCurrency,
  withCurrencyInFileName,
  withCurrencyInTitle
} from '@accounting/hooks/useDynamicCurrencyOptions';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import {
  buildQueryString,
  getFormattedFileName
} from '@accounting/utils/commonFunc';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';

// --- local ---
import formatTransaction from '../transactionHelper';
import useBranches from '../useBranches';

/**
 * A section heading row on screen (Opening Balance, Receipt, Payment, Closing
 * Balance): a theme-aware tint, mixed into the card colour so it stays opaque.
 */
const SECTION_ROW_BG =
  'color-mix(in srgb, var(--secondary) 14%, var(--card-bg))';

/** The PDF's grid lines, and the darker rule above each section heading. */
const PDF_GRID_COLOR = 'gray';
const PDF_SECTION_RULE_COLOR = 'black';

/**
 * An amount as its magnitude plus its Dr./Cr. side, through the shared
 * formatTransaction - the same convention the ledger and financial reports
 * use. A bare Math.abs() used to drop the sign, so a negative (Cr.) balance
 * read exactly like a positive (Dr.) one. Screen, PDF and both grand totals
 * all go through here so they cannot drift.
 *
 *   null / undefined / ''  -> ''        (no amount to show)
 *   0                      -> '0.00'    (no side)
 *   1234.5                 -> '1,234.50 Dr.'
 *   -1234.5                -> '1,234.50 Cr.'
 */
const formatBalance = (value) => {
  if (value === null || value === undefined || value === '') return '';

  const { amount, transactionType } = formatTransaction(0, Number(value));

  return transactionType ? `${amount} ${transactionType}` : amount;
};

const PaymentReceiptReportPreview = ({ params = {} }) => {
  const { activeBranch } = useBranches();

  const {
    data: {
      data: {
        receipts = [],
        payments = [],
        opening = [],
        closing = [],
        totalReceipt = '',
        totalPayment = ''
      } = {}
    } = {},
    isLoading: prDataLoading
  } = useGET(
    // Built here rather than handed to axios as `params`: axios writes an array
    // as `glIds[]=a&glIds[]=b`, which ASP.NET does not bind. buildQueryString
    // repeats the key (`glIds=a&glIds=b`) and drops empty values, the same as
    // axios did for the rest (null/undefined).
    `${API.GetPaymentReceipt}?${buildQueryString(params)}`,
    null,
    Boolean(Object.values(params).length)
  );

  /**
   * The four buckets the API sends, in the client's own PDF order (2026-10-11):
   * the Receipt side is Opening Balance then Receipt, the Payment side Payment
   * then Closing Balance. They used to run together as one list per side with
   * nothing to tell them apart; now each opens with its own heading - on
   * screen and in the PDF. The data model is unchanged.
   */
  const receiptSections = [
    { key: 'opening', label: 'Opening Balance', nodes: opening },
    { key: 'receipts', label: 'Receipt', nodes: receipts }
  ];
  const paymentSections = [
    { key: 'payments', label: 'Payment', nodes: payments },
    { key: 'closing', label: 'Closing Balance', nodes: closing }
  ];

  /**
   * On screen each non-empty bucket becomes a heading row with its accounts
   * underneath (a tree root), so the table's search keeps a heading while
   * anything under it matches, and a section can be collapsed.
   */
  const toSectionTree = (sections) =>
    sections
      .filter((section) => section.nodes?.length)
      .map((section) => ({
        accountId: `section-${section.key}`,
        accountName: section.label,
        isSection: true,
        subTrees: section.nodes
      }));

  const RECEIPT_ARR = toSectionTree(receiptSections);
  const PAYMENT_ARR = toSectionTree(paymentSections);

  // Receipt and Payment are two independent DataTable instances, each with
  // its own "Search all columns..." box, so each needs its own filter state.
  const [receiptGlobalFilter, setReceiptGlobalFilter] = useState('');
  const [paymentGlobalFilter, setPaymentGlobalFilter] = useState('');

  const handleReceiptFilterChange = useCallback((_data, _filters, search) => {
    setReceiptGlobalFilter(search ?? '');
  }, []);

  const handlePaymentFilterChange = useCallback((_data, _filters, search) => {
    setPaymentGlobalFilter(search ?? '');
  }, []);

  // Mirrors the 'particulars' column's own accessorFn (accountNo + accountName).
  const particularsForSearch = (item) =>
    [item?.accountNo, item?.accountName].filter(Boolean).join(' ');

  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return (
      particularsForSearch(item).toLowerCase().includes(lowerSearch) ||
      item?.amount?.toString().toLowerCase().includes(lowerSearch)
    );
  };

  // Rebuilds the tree from the raw source instead of trusting the table's
  // row model output — a matched row's own `.subTrees` still points at its
  // full, unfiltered subtree, so re-flattening it would leak unrelated rows.
  const filterReceiptPaymentTree = (nodes = [], search = '') => {
    if (!search?.trim()) return nodes;

    return nodes.reduce((acc, node) => {
      const matchedChildren = filterReceiptPaymentTree(
        node?.subTrees ?? [],
        search
      );
      const isMatch = matchesGlobalFilter(node, search);

      if (isMatch || matchedChildren.length > 0) {
        acc.push({ ...node, subTrees: matchedChildren });
      }

      return acc;
    }, []);
  };

  // Each bucket filtered on its own, so the PDF can head each one; a bucket
  // the search empties is left out, heading and all.
  const filterSections = (sections, search) =>
    sections
      .map((section) => ({
        ...section,
        nodes: filterReceiptPaymentTree(section.nodes ?? [], search)
      }))
      .filter((section) => section.nodes.length);

  const RECEIPT_EXPORT_SECTIONS = filterSections(
    receiptSections,
    receiptGlobalFilter
  );
  const PAYMENT_EXPORT_SECTIONS = filterSections(
    paymentSections,
    paymentGlobalFilter
  );

  const displayCurrency = resolveDisplayCurrency(
    params?.currencyCode,
    activeBranch?.currencyCode
  );
  const selectedCurrencyText = displayCurrency ? ` (${displayCurrency})` : '';
  const amountColumnText = `Amount${selectedCurrencyText}`;
  const grandTotalText = `Grand Total${selectedCurrencyText}: `;

  const columns = useMemo(
    () => [
      {
        header: '',
        accessorKey: 'sl',
        size: 50,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false,
        meta: { hideInToggler: true }
      },
      {
        header: 'Particulars',
        id: 'particulars',
        // A section heading is not searchable text of its own - the search
        // keeps it while an account under it matches.
        accessorFn: (row) =>
          row.isSection
            ? ''
            : [row.accountNo, row.accountName].filter(Boolean).join(' '),
        cell: ({ row }) => {
          const { accountNo, accountName, isSection } = row.original;
          if (isSection) return accountName;
          return accountName ? `${accountNo} - ${accountName}` : accountNo;
        },
        // DataTable tints the whole row from the first column with a rowBg.
        rowBg: (row) => (row?.isSection ? SECTION_ROW_BG : ''),
        enableColumnFilter: true,
        enableSorting: false,
        filterFn: 'customFilter',
        size: 200
      },
      {
        header: amountColumnText,
        accessorKey: 'amount',
        // A section heading has no amount of its own.
        cell: ({ row, getValue }) =>
          row.original?.isSection ? '' : formatBalance(getValue()),
        enableColumnFilter: true,
        enableSorting: false,
        filterFn: 'customFilter',
        size: 100,
        meta: { align: 'right' }
      }
    ],
    [amountColumnText]
  );

  const flattenTreeRows = (items = [], level = 0) => {
    if (!Array.isArray(items)) return [];

    return items.flatMap(({ accountName, amount, isParent, subTrees }) => {
      const isBold = isParent?.toUpperCase() === 'P';
      const currentRow = [
        {
          text: accountName || '',
          bold: isBold,
          fillColor: level === 0 ? '#e1e1e3' : '',
          margin: [isBold ? 0 : 10, 0, 0, 0]
        },
        {
          text: formatBalance(amount),
          bold: isBold,
          alignment: 'right',
          fillColor: level === 0 ? '#e1e1e3' : ''
        }
      ];

      const subRows =
        subTrees?.length > 0 ? flattenTreeRows(subTrees, level + 1) : [];

      return [currentRow, ...subRows];
    });
  };

  const emptyCell = { text: '', border: [false, false, false, false] };

  /**
   * One side's rows for the PDF: each section opens with its heading - bold,
   * a size up, with a dark rule above it. The rule is the heading cells' own
   * top border colour, so it is drawn on that side only (the other side's row
   * at the same index belongs to another section); the colSpan placeholder
   * carries the colour too, or half of the line would stay grey. A blank row
   * parts it from the section above.
   */
  const sectionPdfRows = (sections) => {
    const sectionRuleColor = [
      PDF_GRID_COLOR,
      PDF_SECTION_RULE_COLOR,
      PDF_GRID_COLOR,
      PDF_GRID_COLOR
    ];
    return sections.flatMap(({ label, nodes }, index) => [
      ...(index > 0 ? [[emptyCell, emptyCell]] : []),
      [
        {
          text: label,
          bold: true,
          fontSize: 9,
          colSpan: 2,
          margin: [0, 2, 0, 2],
          borderColor: sectionRuleColor
        },
        // pdfmake refuses a bare `{ borderColor }` placeholder ("Unrecognized
        // document structure") - it needs a text node to carry the colour.
        { text: '', borderColor: sectionRuleColor }
      ],
      ...flattenTreeRows(nodes)
    ]);
  };

  const zipSideBySide = (leftRows, rightRows) => {
    const maxLen = Math.max(leftRows.length, rightRows.length);
    const rows = [];
    for (let i = 0; i < maxLen; i++) {
      const left = leftRows[i] || [emptyCell, emptyCell];
      const right = rightRows[i] || [emptyCell, emptyCell];
      rows.push([...left, ...right]);
    }
    return rows;
  };

  const baseTitleText = 'Payment Receipt Report';
  const titleText = withCurrencyInTitle(baseTitleText, displayCurrency);
  const exportFileName = withCurrencyInFileName(baseTitleText, displayCurrency);
  const subTitleDateRange = `${dateFormatter(params?.fromDate) || ''} To ${dateFormatter(params?.toDate) || ''}`;

  const tableColumns = [
    {
      text: 'Particulars',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: amountColumnText,
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Particulars',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: amountColumnText,
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    }
  ];

  const receiptRows = sectionPdfRows(RECEIPT_EXPORT_SECTIONS);
  const paymentRows = sectionPdfRows(PAYMENT_EXPORT_SECTIONS);

  const tableBody = [
    tableColumns,
    ...zipSideBySide(receiptRows, paymentRows),
    [
      { text: grandTotalText, alignment: 'right', bold: true },
      {
        text: formatBalance(totalReceipt),
        alignment: 'right',
        bold: true
      },
      { text: grandTotalText, alignment: 'right', bold: true },
      {
        text: formatBalance(totalPayment),
        alignment: 'right',
        bold: true
      }
    ]
  ];

  const docDef = createDocDef(
    {
      pageOrientation: 'portrait',
      content: [
        {
          fontSize: 8,
          table: {
            widths: ['*', 85, 85],
            body: [
              [
                {
                  text: titleText,
                  colSpan: 3,
                  alignment: 'center',
                  style: 'header'
                },
                {},
                {}
              ],
              [
                {
                  text: subTitleDateRange,
                  colSpan: 3,
                  alignment: 'center'
                },
                {},
                {}
              ]
            ]
          },
          layout: {
            hLineColor: function (i, node) {
              return i === 0 || i === node.table.body.length ? 'black' : 'gray';
            },
            vLineColor: function (i, node) {
              return i === 0 || i === node.table.widths.length
                ? 'black'
                : 'gray';
            }
          }
        },
        { text: '.', color: '#fff' },
        {
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: ['*', 85, '*', 85],
            body: tableBody
          },
          layout: {
            hLineColor: PDF_GRID_COLOR,
            vLineColor: PDF_GRID_COLOR
          }
        }
      ]
    },
    titleText
  );

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  return (
    <>
      {Object.values(params).length > 0 ? (
        <>
          <div className="d-flex justify-content-end gap-2 mb-3">
            <CommonTooltip text={'Print'}>
              <button
                onClick={() => printPDFprint(docDef)}
                className={`btn btn-success shadow sharp me-1`}
                disabled={prDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() => printPDF(docDef, exportFileName)}
                className={`btn btn-success shadow sharp me-1`}
                disabled={prDataLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <Row className="g-3">
            <Col lg={6}>
              <p className="text-center fw-bold fs-3 p-0 m-0">Receipt</p>
              <DataTable
                columns={columns}
                data={RECEIPT_ARR ?? []}
                isTree={true}
                childKey="subTrees"
                isLoading={
                  Boolean(Object.values(params).length) && prDataLoading
                }
                canPaginate={false}
                showColFilter={false}
                showColVisibilitySetting={false}
                onFilteredDataChange={handleReceiptFilterChange}
                // actionIcons={actionIcons}
                isHeaderSticky
                isExpanded={true}
                rowClassName={(original) => {
                  if (original?.isSection) return 'fw-bold';
                  if (original?.isParent?.toLowerCase() === 'p')
                    return 'fw-bold';
                  // if (original?.accLevel === 4) return 'fst-italic';
                }}
                footerRows={[
                  {
                    particulars: grandTotalText,
                    amount: formatBalance(totalReceipt)
                  }
                ]}
              />
            </Col>

            <Col lg={6}>
              <p className="text-center fw-bold fs-3 p-0 m-0">Payment</p>
              <DataTable
                columns={columns}
                data={PAYMENT_ARR ?? []}
                isTree={true}
                childKey="subTrees"
                isLoading={
                  Boolean(Object.values(params).length) && prDataLoading
                }
                canPaginate={false}
                showColFilter={false}
                showColVisibilitySetting={false}
                onFilteredDataChange={handlePaymentFilterChange}
                // actionIcons={actionIcons}
                isHeaderSticky
                isExpanded={true}
                rowClassName={(original) => {
                  if (original?.isSection) return 'fw-bold';
                  if (original?.isParent?.toLowerCase() === 'p')
                    return 'fw-bold';
                  // if (original?.accLevel === 4) return 'fst-italic';
                }}
                footerRows={[
                  {
                    particulars: grandTotalText,
                    amount: formatBalance(totalPayment)
                  }
                ]}
              />
            </Col>
          </Row>
        </>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>payment receipt</strong> data
          </p>
        </div>
      )}
    </>
  );
};

export default PaymentReceiptReportPreview;

import pdfMake from 'pdfmake/build/pdfmake.js';
import { useCallback, useMemo, useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { API } from '../../../api/endpoints';
import CommonTooltip from '../../../components/common/CommonTooltip';
import DataTable from '../../../components/common/DataTable/DataTable';
import useGET from '../../../hooks/use-get.hook';
import {
  resolveDisplayCurrency,
  withCurrencyInFileName,
  withCurrencyInTitle
} from '../../../hooks/useDynamicCurrencyOptions';
import useBranches from '../useBranches';
import { dateFormatter } from '../../../utilities/acc_dateFormatter';
import { createDocDef } from '../../../utilities/pdfBaseConfiguration';
import { vfs_fonts } from '../../../utilities/vfs_fonts';
import { getFormattedFileName } from '../../../utils/commonFunc';
import amountFormatter from '../../../utils/other-text';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '../../../utils/reportTheme';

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
    API.GetPaymentReceipt,
    params,
    Boolean(Object.values(params).length)
  );

  const RECEIPT_ARR = [...opening, ...receipts];
  const PAYMENT_ARR = [...payments, ...closing];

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

  const RECEIPT_EXPORT_ARR = filterReceiptPaymentTree(
    RECEIPT_ARR,
    receiptGlobalFilter
  );
  const PAYMENT_EXPORT_ARR = filterReceiptPaymentTree(
    PAYMENT_ARR,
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
        accessorFn: (row) =>
          [row.accountNo, row.accountName].filter(Boolean).join(' '),
        cell: ({ row }) => {
          const { accountNo, accountName } = row.original;
          return accountName ? `${accountNo} - ${accountName}` : accountNo;
        },
        enableColumnFilter: true,
        enableSorting: false,
        filterFn: 'customFilter',
        size: 200
      },
      {
        header: amountColumnText,
        accessorKey: 'amount',
        cell: ({ getValue }) => amountFormatter(Math.abs(getValue())),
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
          text: amount != null ? amountFormatter(Math.abs(amount)) : '',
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

  const receiptRows = flattenTreeRows(RECEIPT_EXPORT_ARR);
  const paymentRows = flattenTreeRows(PAYMENT_EXPORT_ARR);

  const tableBody = [
    tableColumns,
    ...zipSideBySide(receiptRows, paymentRows),
    [
      { text: grandTotalText, alignment: 'right', bold: true },
      {
        text: `${amountFormatter(Math.abs(totalReceipt)) || ''}`,
        alignment: 'right',
        bold: true
      },
      { text: grandTotalText, alignment: 'right', bold: true },
      {
        text: `${amountFormatter(Math.abs(totalPayment)) || ''}`,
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
            hLineColor: 'gray',
            vLineColor: 'gray'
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
                  if (original?.isParent?.toLowerCase() === 'p')
                    return 'fw-bold';
                  // if (original?.accLevel === 4) return 'fst-italic';
                }}
                footerRows={[
                  {
                    particulars: grandTotalText,
                    amount: amountFormatter(totalReceipt)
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
                  if (original?.isParent?.toLowerCase() === 'p')
                    return 'fw-bold';
                  // if (original?.accLevel === 4) return 'fst-italic';
                }}
                footerRows={[
                  {
                    particulars: grandTotalText,
                    amount: amountFormatter(totalPayment)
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

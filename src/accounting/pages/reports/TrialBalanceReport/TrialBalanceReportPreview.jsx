// --- third-party packages ---
import React, { useMemo, useState, useCallback } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { FaList, FaRegListAlt } from 'react-icons/fa';
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import DimensionBreakdownTable from '@accounting/components/common/DimensionBreakdownTable';
import useGET from '@accounting/hooks/use-get.hook';
import {
  resolveDisplayCurrency,
  withCurrencyInFileName,
  withCurrencyInTitle
} from '@accounting/hooks/useDynamicCurrencyOptions';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { gl_summary_report_path } from '@accounting/utilities/pathName';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import {
  getFormattedFileName,
  withoutEmptyValues
} from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';

// --- local ---
import { buildAccountRowMeta } from '../excelAccountColumns';
import formatTransaction from '../transactionHelper';
import useBranches from '../useBranches';

//pdfMake
// import pdfMake from 'pdfmake/build/pdfmake';
// import pdfFonts from 'pdfmake/build/vfs_fonts';
// import { poppinsRegular, poppinsBold } from './customFont';

// pdfMake.vfs = pdfFonts.pdfMake.vfs;
// window.pdfMake.vfs['poppinsRegular'] = poppinsRegular;
// window.pdfMake.vfs['poppinsBold'] = poppinsBold;

const TrialBalanceReportPreview = ({ params }) => {
  const [isLoading, setIsLoading] = useState(false);

  const { rowIdentity: comeBackIdentity, navigateTo } = useReportNavigation(
    'trialBalanceReportPageFilter'
  );

  const { activeBranch, isActiveBranchConsolidated } = useBranches();

  const queryParams = withoutEmptyValues(params);

  const { reportType = '', accType = '' } = params || {};

  const { data, isLoading: trialBalanceDataLoading } = useGET(
    reportType === 'details' ? API.GetTrialBalanceDetails : API.GetTrialBalance,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const dataArr = data?.data?.trialBalanceDetailsTree || [];
  const totalDr = data?.data?.gtDrAmount || null;
  const totalCr = data?.data?.gtCrAmount || null;

  // Only the summary view (reportType !== 'details') renders a DataTable —
  // the details view uses DimensionBreakdownTable, which has no client-side
  // filter to be inconsistent with, so this only applies to summary export.
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  const summaryGlobalSearchableKeys = [
    'accountNo',
    'accountName',
    'openingBalance',
    'totalDrAmount',
    'totalCrAmount',
    'closingBalance'
  ];

  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return summaryGlobalSearchableKeys.some((key) =>
      item?.[key]?.toString().toLowerCase().includes(lowerSearch)
    );
  };

  // Rebuilds the tree from the raw source instead of trusting the table's
  // row model output — a matched row's own `.subTrees` still points at its
  // full, unfiltered subtree, so re-flattening it would leak unrelated rows.
  // Works for the flat (accType === 'c') case too, since a node with no
  // subTrees simply contributes no matched children.
  const filterSummaryTree = (nodes = [], search = '') => {
    if (!search?.trim()) return nodes;

    return nodes.reduce((acc, node) => {
      const matchedChildren = filterSummaryTree(node?.subTrees ?? [], search);
      const isMatch = matchesGlobalFilter(node, search);

      if (isMatch || matchedChildren.length > 0) {
        acc.push({ ...node, subTrees: matchedChildren });
      }

      return acc;
    }, []);
  };

  const summaryExportData = filterSummaryTree(dataArr, globalFilter);

  // Details view: repeat the account and parent dimensions on every row. Kept
  // here rather than in the table because the Excel export follows it too.
  const [fillEmptyCells, setFillEmptyCells] = useState(false);

  // const gtClosingBalance = data?.data?.gtClosingBalance || null;
  // const gtOpeningBalance = data?.data?.gtOpeningBalance || null;

  const displayCurrency = resolveDisplayCurrency(
    queryParams?.currencyCode,
    activeBranch?.currencyCode
  );
  const titleText = withCurrencyInTitle('Trial Balance Report', displayCurrency);
  const detailsTitleText = withCurrencyInTitle(
    'Trial Balance Details Report',
    displayCurrency
  );
  const exportFileName = withCurrencyInFileName(
    'Trial Balance Report',
    displayCurrency
  );
  const detailsExportFileName = withCurrencyInFileName(
    'Trial Balance Details Report',
    displayCurrency
  );
  const subTitleDateRange = `${dateFormatter(queryParams?.fromDate) || ''} To ${dateFormatter(queryParams?.toDate) || ''}`;

  // download excel file
  const handleExportExcel = () => {
    const accountRowMeta = buildAccountRowMeta(summaryExportData);
    const isParentAccount = (row) =>
      accountRowMeta.get(String(row?.accountNo))?.isParent?.toUpperCase() ===
      'P';
    const isTopLevelAccount = (row) =>
      accountRowMeta.get(String(row?.accountNo))?.level === 0;

    const summaryDecoration = [
      {
        key: 'accountNo',
        label: 'Account No',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 15
      },
      {
        key: 'accountName',
        label: 'Account Name',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 40,
        extra: {
          bold: true,
          fontSize: 10,
          align: 'right'
        }
      },
      {
        key: 'openingBalance',
        label: 'Opening Balance',
        render: (row) => Math.abs(row?.openingBalance || 0),
        format: '#,##0.00',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 30
      },
      {
        key: 'openingType',
        label: ' ',
        render: (row) => {
          const { transactionType } = formatTransaction(
            row?.accTypeId,
            row?.openingBalance || 0
          );
          return transactionType;
        },
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : '')
      },
      {
        key: 'totalDrAmount',
        label: accType === 'c' ? 'Total Dr.' : 'Dr. Amount',
        render: (row) => Math.abs(row?.totalDrAmount || 0),
        format: '#,##0.00',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 30
      },
      {
        key: 'totalCrAmount',
        label: accType === 'c' ? 'Total Cr.' : 'Cr. Amount',
        render: (row) => Math.abs(row?.totalCrAmount || 0),
        format: '#,##0.00',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 30
      },
      {
        key: 'closingBalance',
        label: 'Closing Balance',
        render: (row) => Math.abs(row?.closingBalance || 0),
        format: '#,##0.00',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 30
      },
      {
        key: 'closingType',
        label: ' ',
        render: (row) => {
          const { transactionType } = formatTransaction(
            row?.accTypeId,
            row?.closingBalance || 0
          );
          return transactionType;
        },
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : '')
      }
    ];

    const summaryGrantTotalRow = [
      {
        accountName: 'Grand Total: ',
        totalDrAmount: Math.abs(totalDr || 0),
        totalCrAmount: Math.abs(totalCr || 0)
      }
    ];

    const summaryColCount = summaryDecoration.length;

    const topHeaders = [
      [
        {
          title: titleText,
          colspan: summaryColCount,
          align: 'center',
          fontSize: 12,
          bold: true
        }
      ],
      [
        {
          title: subTitleDateRange,
          colspan: summaryColCount,
          align: 'center',
          fontSize: 10
        }
      ],
      []
    ];

    if (reportType === 'details') {
      // 1. Discover dimension column names in tree-traversal order
      const seenDims = new Map();
      const walkDims = (nodes) => {
        if (!Array.isArray(nodes)) return;
        for (const node of nodes) {
          const dim = node?.dimensionName;
          if (dim && !seenDims?.has(dim)) seenDims?.set(dim, seenDims?.size);
          walkDims(node?.children);
        }
      };

      for (const root of dataArr) walkDims(root?.children);
      const dimCols = [...seenDims.keys()];

      // 2. Pre-flatten nested tree into flat rows
      //    exportStyledXL internally uses flattenTree which only recurses into 'subTrees',
      //    so we flatten first and pass the result as a plain list.
      const flatDetailRows = [];

      // `inherited` holds the label cells of this row's ancestors, repeated
      // on the row when fillEmptyCells is on.
      const flattenDetail = (nodes, depth, inherited = {}) => {
        if (!Array.isArray(nodes)) return;
        for (const node of nodes) {
          const isRoot = depth === 0;
          // The label cells this row owns: the account on a root row, its own
          // dimension below that.
          const own = isRoot
            ? {
                accountNo: node?.accountNo ?? '',
                accountName: node?.accountName ?? node?.name ?? ''
              }
            : node?.dimensionName
              ? { [node.dimensionName]: node?.name ?? '' }
              : {};
          const row = {
            accountNo: '',
            accountName: '',
            ...Object.fromEntries(dimCols.map((dim) => [dim, ''])),
            ...(fillEmptyCells ? inherited : {}),
            ...own
          };
          row.openingBalance = Math.abs(parseFloat(node?.openingBalance) || 0);
          row.totalDrAmount = Math.abs(parseFloat(node?.totalDrAmount) || 0);
          row.totalCrAmount = Math.abs(parseFloat(node?.totalCrAmount) || 0);
          row.closingBalance = Math.abs(parseFloat(node?.closingBalance) || 0);
          flatDetailRows.push(row);
          if (Array.isArray(node?.children) && node.children.length > 0) {
            flattenDetail(node.children, depth + 1, { ...inherited, ...own });
          }
        }
      };

      flattenDetail(dataArr, 0);

      // 3. Shared style helpers — root rows get bold + grey bg. A root row is
      //    the only one with an account name, unless fillEmptyCells repeated
      //    it; then it is the only one with no dimension.
      const isRootRow = fillEmptyCells
        ? (row) => dimCols.every((dim) => !row[dim])
        : (row) => !!row.accountName;
      const amountColStyle = {
        format: '#,##0.00',
        width: 18,
        bold: isRootRow,
        fontSize: (row) => (isRootRow(row) ? 10 : 9),
        bgColor: (row) => (isRootRow(row) ? 'E1E1E3' : '')
      };

      // 4. Build decoration dynamically — accountName + one col per dim + amount cols
      const detailDecoration = [
        {
          key: 'accountNo',
          label: 'Account No',
          width: 15,
          bold: isRootRow,
          fontSize: (row) => (isRootRow(row) ? 10 : 9),
          bgColor: (row) => (isRootRow(row) ? 'E1E1E3' : '')
        },
        {
          key: 'accountName',
          label: 'Account Name',
          width: 35,
          bold: isRootRow,
          fontSize: (row) => (isRootRow(row) ? 10 : 9),
          bgColor: (row) => (isRootRow(row) ? 'E1E1E3' : ''),
          extra: { bold: true, fontSize: 10, align: 'right' }
        },
        ...dimCols.map((dim) => ({
          key: dim,
          label: dim,
          width: 22,
          fontSize: 9
        })),
        { key: 'openingBalance', label: 'Opening Balance', ...amountColStyle },
        {
          key: 'totalDrAmount',
          label: accType === 'c' ? 'Total Dr.' : 'Dr. Amount',
          ...amountColStyle
        },
        {
          key: 'totalCrAmount',
          label: accType === 'c' ? 'Total Cr.' : 'Cr. Amount',
          ...amountColStyle
        },
        { key: 'closingBalance', label: 'Closing Balance', ...amountColStyle }
      ];

      const detailColCount = detailDecoration.length;

      const detailGrandTotalRow = {
        accountNo: '',
        accountName: 'Grand Total',
        openingBalance: '',
        totalDrAmount: Math.abs(parseFloat(totalDr) || 0),
        totalCrAmount: Math.abs(parseFloat(totalCr) || 0),
        closingBalance: '',
        ...Object.fromEntries(dimCols.map((dim) => [dim, '']))
      };

      exportStyledXL({
        topHeaders: [
          [
            {
              title: detailsTitleText,
              colspan: detailColCount,
              align: 'center',
              fontSize: 12,
              bold: true
            }
          ],
          [
            {
              title: subTitleDateRange,
              colspan: detailColCount,
              align: 'center',
              fontSize: 10
            }
          ],
          []
        ],
        treeData: flatDetailRows,
        filename: getFormattedFileName(detailsExportFileName),
        decorationStyle: detailDecoration,
        showSequence: false,
        extraRow: [detailGrandTotalRow],
        setIsLoading
      });
      return;
    }

    exportStyledXL({
      topHeaders: topHeaders,
      treeData: summaryExportData,
      filename: getFormattedFileName(exportFileName),
      decorationStyle: summaryDecoration,
      // showSequence: accType !== 'c',
      showSequence: false,
      extraRow: summaryGrantTotalRow,
      setIsLoading
    });
  };

  const formatOpeningClosingBalance = (type, amt) => {
    const { amount, transactionType } = formatTransaction(type, amt);
    return `${amount} ${transactionType}`;
  };

  //#region summary pdf
  const tableColumns = [
    {
      text: 'Account No',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Account Name',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Opening Balance',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Total Dr.',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Total Cr.',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Closing Balance',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    }
  ];

  const pdfTableDataRows = (items = [], level) => {
    if (!Array.isArray(items)) {
      console.error('Expected an array for items');
      return [];
    }

    const dataRow = items?.map(
      ({
        accountNo,
        accountName,
        totalDrAmount,
        totalCrAmount,
        closingBalance,
        openingBalance,
        isParent,
        accTypeId,
        subTrees
      }) => {
        const currentRow = [
          {
            text: accountNo ? `${accountNo}` : '',
            bold: isParent?.toUpperCase() === 'P' ? true : false,
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: accountName ? `${accountName}` : '',
            bold: isParent?.toUpperCase() === 'P' ? true : false,
            alignment: '',
            fillColor: level === 0 ? '#e1e1e3' : '',
            margin: [level * 7 + (level === 0 ? 0 : level * 5), 0, 0, 0]
          },
          {
            text: formatOpeningClosingBalance(accTypeId, openingBalance),
            bold: isParent?.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: amountFormatter(Math.abs(totalDrAmount)),
            bold: isParent?.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: amountFormatter(Math.abs(totalCrAmount)),
            bold: isParent?.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: formatOpeningClosingBalance(accTypeId, closingBalance),
            bold: isParent?.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          }
        ];

        // Recursive call if subTrees are present
        const subRows =
          subTrees?.length > 0 ? pdfTableDataRows(subTrees, level + 1) : [];

        return [currentRow, ...subRows];
      }
    );

    return dataRow.flat();
  };

  const tableBody = [
    tableColumns,
    ...pdfTableDataRows(summaryExportData, 0),
    [
      { text: `Grand Total: `, alignment: 'right', bold: true, colSpan: 2 },
      {},
      {
        text: ``,
        // text: `${amountFormatter(Math.abs(gtOpeningBalance)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${amountFormatter(Math.abs(totalDr)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${amountFormatter(Math.abs(totalCr)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: ``,
        // text: `${amountFormatter(Math.abs(gtClosingBalance)) || ''}`,
        alignment: 'right',
        bold: true
      }
    ]
  ];

  //#endregion

  //#region details pdf

  // Discover ordered dimension column names from the detail data
  const detailDimColumns = useMemo(() => {
    const seen = new Map();
    const walk = (nodes) => {
      if (!Array.isArray(nodes)) return;
      for (const node of nodes) {
        const dim = node?.dimensionName;
        if (dim && !seen.has(dim)) seen.set(dim, seen.size);
        walk(node?.children);
      }
    };
    for (const root of dataArr) walk(root?.children);
    return [...seen.keys()];
  }, [dataArr]);

  const pdfHeaderCell = (text) => ({
    text,
    bold: true,
    alignment: 'center',
    color: REPORT_PRIMARY_TEXT,
    fillColor: REPORT_PRIMARY_BG,
    border: [false, false, false, false]
  });

  const pdfAmountCell = (value, isRoot) => ({
    text: amountFormatter(Math.abs(parseFloat(value) || 0)),
    alignment: 'right',
    bold: isRoot,
    fillColor: isRoot ? '#e1e1e3' : ''
  });

  const detailTableColumns = [
    pdfHeaderCell('Account No'),
    pdfHeaderCell('Account Name'),
    ...detailDimColumns.map(pdfHeaderCell),
    pdfHeaderCell('Opening Balance'),
    pdfHeaderCell(accType === 'c' ? 'Total Dr.' : 'Dr. Amount'),
    pdfHeaderCell(accType === 'c' ? 'Total Cr.' : 'Cr. Amount'),
    pdfHeaderCell('Closing Balance')
  ];

  const pdfDetailRows = (nodes, depth) => {
    if (!Array.isArray(nodes)) return [];
    const rows = [];
    for (const node of nodes) {
      const isRoot = depth === 0;
      const label = node?.accountName ?? node?.name ?? '';
      const indent = depth * 8;

      rows.push([
        {
          text: isRoot ? (node?.accountNo ?? '') : '',
          bold: isRoot,
          fillColor: isRoot ? '#e1e1e3' : ''
        },
        // Account Name column — filled only for root rows
        {
          text: isRoot ? label : '',
          bold: isRoot,
          fillColor: isRoot ? '#e1e1e3' : '',
          margin: [0, 0, 0, 0]
        },
        // One cell per dimension — filled only at the matching depth
        ...detailDimColumns.map((dim) => ({
          text: !isRoot && node?.dimensionName === dim ? label : '',
          fillColor: '',
          margin: [!isRoot && node?.dimensionName === dim ? indent : 0, 0, 0, 0]
        })),
        // Amount columns
        pdfAmountCell(node?.openingBalance, isRoot),
        pdfAmountCell(node?.totalDrAmount, isRoot),
        pdfAmountCell(node?.totalCrAmount, isRoot),
        pdfAmountCell(node?.closingBalance, isRoot)
      ]);

      if (Array.isArray(node?.children) && node.children.length > 0) {
        rows.push(...pdfDetailRows(node.children, depth + 1));
      }
    }
    return rows;
  };

  const totalLabelColSpan = 2 + detailDimColumns.length;
  const pdfGrandTotalRow = [
    {
      text: 'Grand Total',
      bold: true,
      colSpan: totalLabelColSpan,
      alignment: 'right',
      fillColor: '#D9D9D9'
    },
    ...Array(totalLabelColSpan - 1).fill({}),
    { text: '', alignment: 'right', bold: true, fillColor: '#D9D9D9' },
    {
      text: amountFormatter(Math.abs(parseFloat(totalDr) || 0)),
      alignment: 'right',
      bold: true,
      fillColor: '#D9D9D9'
    },
    {
      text: amountFormatter(Math.abs(parseFloat(totalCr) || 0)),
      alignment: 'right',
      bold: true,
      fillColor: '#D9D9D9'
    },
    { text: '', alignment: 'right', bold: true, fillColor: '#D9D9D9' }
  ];

  const detailTableBody = [
    detailTableColumns,
    ...pdfDetailRows(dataArr, 0),
    pdfGrandTotalRow
  ];

  // widths: accountName fills remaining space, dim cols auto-size, amount cols
  // fixed (rescaled for portrait - was 62 each under landscape's wider page).
  const detailColWidths = [
    'auto',
    '*',
    ...detailDimColumns.map(() => 'auto'),
    42,
    42,
    42,
    42
  ];

  //#endregion

  //#region PDF Base and related functions
  const docDef = createDocDef(
    {
      pageOrientation: 'portrait',
      content: [
        {
          fontSize: 8,
          table: {
            // Rescaled for portrait (was ['*', 85, 85]).
            widths: ['*', 57, 57],
            body: [
              [
                {
                  text: reportType === 'details' ? detailsTitleText : titleText,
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
          // Details view can carry several dynamic dimension columns on top
          // of the fixed ones - shrunk from 8 for a better fit in portrait.
          fontSize: reportType === 'details' ? 7 : 8,
          table: {
            headerRows: 1,
            widths:
              reportType === 'details'
                ? detailColWidths
                : // Rescaled for portrait (was ['*', 85, 85, 85, 85]).
                  ['auto', '*', 57, 57, 57, 57],
            body: reportType === 'details' ? detailTableBody : tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    reportType === 'details' ? detailsTitleText : titleText
  );

  const printPDF = (content) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
    // .download(`${fileName + Date.now()}.pdf`);
  };

  const downloadPdf = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };
  //#endregion

  const expandableColumn = [
    {
      header: 'SL',
      accessorKey: 'sl',
      size: 20,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false
    }
  ];

  const summaryGeneralColumns = [
    {
      header: 'Account No',
      accessorKey: 'accountNo',
      cell: ({ getValue, row }) => {
        const { isParent } = row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {getValue()}
          </span>
        );
      }
    },
    {
      header: 'Account Name',
      accessorKey: 'accountName',
      cell: ({ getValue, row }) => {
        const { isParent } = row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {getValue()}
          </span>
        );
      }
    },
    {
      accessorKey: 'openingBalance',
      header: 'Opening Balance',
      cell: (info) => {
        const { accTypeId, openingBalance, isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {formatOpeningClosingBalance(accTypeId, openingBalance)}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    },
    {
      accessorKey: 'totalDrAmount',
      header: 'Total Dr.',
      cell: (info) => {
        const { isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {amountFormatter(Math.abs(info.getValue()))}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    },
    {
      accessorKey: 'totalCrAmount',
      header: 'Total Cr.',
      cell: (info) => {
        const { isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {amountFormatter(Math.abs(info.getValue()))}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    },
    {
      accessorKey: 'closingBalance',
      header: () => 'Closing Balance',
      cell: (info) => {
        const { accTypeId, closingBalance, isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {formatOpeningClosingBalance(accTypeId, closingBalance)}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    }
  ];

  const summaryColumns = useMemo(() => {
    if (accType === 'c') {
      return summaryGeneralColumns;
    } else return [...expandableColumn, ...summaryGeneralColumns];
  }, [accType]);

  const tableData = useMemo(() => dataArr, [dataArr]);

  const pathMap = new Map([
    [
      1,
      {
        routePath: '/supplier-wise-summary-report',
        dropDownListEndPoint: API.SUPPLIER_DD
      }
    ],
    [
      2,
      {
        routePath: '/customer-wise-summary-report',
        dropDownListEndPoint: API.CUSTOMER_DD
      }
    ],
    [
      3,
      {
        routePath: '/bank-account-wise-summary-report',
        dropDownListEndPoint: API.DROPDOWN_ACCOUNT
      }
    ]
  ]);

  const summaryQueryParamGenerator = async (item) => {
    const reconGLtypeID = parseInt(item?.reconGLType);
    const response = await accountingAxiosInstance.get(
      `${pathMap.get(reconGLtypeID)?.dropDownListEndPoint}?reconGlId=${item?.accountId}`
    );
    const allAccIds = response?.data?.data?.map((item) => item.id) || [];

    const reconGlWiseReportFilter = {
      accountIds: allAccIds,
      reconGlId: item?.accountId,
      reconGLFor: reconGLtypeID,
      fromDate: formatDate(queryParams?.fromDate),
      toDate: formatDate(queryParams?.toDate),
      pageNumber: 1,
      pageSize: 20,
      isIgnoreZero: true,
      statementType: item?.statementType,
      coaName: item?.accountName,
      coaNumber: item?.accountNo
    };

    return { reconGlWiseReportFilter, reconGLtypeID };
  };

  const handleSummaryNavigation = async (item) => {
    const { reconGlWiseReportFilter, reconGLtypeID } =
      await summaryQueryParamGenerator(item);

    navigateTo(pathMap.get(reconGLtypeID)?.routePath, {
      targetFilterKey: 'indicatorWiseReportFilter',
      targetFilters: reconGlWiseReportFilter,
      selfFilters: queryParams,
      selfRowIdentity: item?.accountId
    });
  };

  const handleRightClick = async (item) => {
    const { reconGlWiseReportFilter: formData, reconGLtypeID } =
      await summaryQueryParamGenerator(item);
    const encoded = encodeURIComponent(JSON.stringify(formData));
    const targetURL = pathMap.get(reconGLtypeID)?.routePath;
    window.open(`${targetURL}?data=${encoded}`, '_blank');
  };

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />,
      handler: (item) => {
        navigateTo(gl_summary_report_path, {
          targetFilterKey: 'glSummaryReportPageFilter',
          targetFilters: {
            ...queryParams, // carries dimensionItem (dimensions), branchIds, currencyCode, dates, flags
            accountNumber: item?.accountNo,
            accTypeId: item?.accTypeId,
            accountName: item?.accountName,
            chartOfAccountId: item?.accountId
          },
          selfFilters: queryParams,
          selfRowIdentity: item?.accountId
        });
      },
      isShow: (row) => row?.original?.isParent?.toLowerCase() === 'c',
      bgColor: 'btn-success',
      tooltip: 'GL Sum'
    },
    {
      icon: <FaRegListAlt color="white" size={14} />,
      handler: handleSummaryNavigation,
      canRightClick: true,
      rightClickHandler: handleRightClick,
      bgColor: 'btn-success',
      tooltip: 'Summary',
      isShow: (row) => {
        const allowedTypes = [1, 2, 3];
        const canShow =
          row?.original?.isReconGL &&
          allowedTypes?.includes(parseInt(row?.original?.reconGLType));
        return canShow;
      }

      // (row?.original?.isReconGL && row?.original?.reconGLType === 1) ||
      // (row?.original?.isReconGL && row?.original?.reconGLType === 2)
    }
  ];

  return (
    <div>
      {Object.values(queryParams).length > 0 ? (
        <div className="rounded">
          <div className="d-flex justify-content-end gap-2 mb-3">
            {/* Print and PDF are both summary-only - they render the same
                pdfMake docDef, just to a print dialog vs. a download. Excel is
                unaffected and stays available on both views. */}
            {reportType !== 'details' && (
              <>
                <CommonTooltip text={'Print'}>
                  <button
                    onClick={() => printPDF(docDef)}
                    className={`btn btn-success shadow sharp me-1`}
                    disabled={isLoading || trialBalanceDataLoading}>
                    <BsPrinter className="fs-3" />
                  </button>
                </CommonTooltip>

                <CommonTooltip text={'PDF'}>
                  <button
                    onClick={() => downloadPdf(docDef, exportFileName)}
                    className={`btn btn-success shadow sharp me-1`}
                    disabled={isLoading || trialBalanceDataLoading}>
                    <BsFiletypePdf className="fs-3" />
                  </button>
                </CommonTooltip>
              </>
            )}

            <CommonTooltip text={'Excel'}>
              <button
                onClick={handleExportExcel}
                className={`btn btn-info shadow sharp me-1`}
                disabled={isLoading || trialBalanceDataLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <div className="bg-white rounded px-3 py-4">
            <Table className="table-hover table-responsive">
              <thead className="thead-primary">
                <tr className="fs-4 fw-bold text-center">
                  <td className="text-center">
                    {reportType === 'details' ? detailsTitleText : titleText}
                  </td>
                </tr>
                <tr className="fs-4 fw-bold text-center">
                  <td className="text-center">
                    {dateFormatter(queryParams?.fromDate)}
                    &emsp; To &emsp;
                    {dateFormatter(queryParams?.toDate)}
                  </td>
                </tr>
              </thead>
            </Table>

            {reportType === 'details' ? (
              <DimensionBreakdownTable
                data={dataArr}
                isLoading={trialBalanceDataLoading}
                fillEmptyCells={fillEmptyCells}
                onFillEmptyCellsChange={setFillEmptyCells}
                rootColumnHeader="Account Name"
                rootLeadingColumns={[
                  { key: 'accountNo', header: 'Account No' }
                ]}
                columns={[
                  {
                    key: 'openingBalance',
                    header: 'Opening Balance',
                    render: (val) =>
                      val != null ? amountFormatter(Math.abs(val)) : ''
                  },
                  {
                    key: 'totalDrAmount',
                    header: accType === 'c' ? 'Total Dr.' : 'Dr. Amount',
                    render: (val) =>
                      val != null ? amountFormatter(Math.abs(val)) : ''
                  },
                  {
                    key: 'totalCrAmount',
                    header: accType === 'c' ? 'Total Cr.' : 'Cr. Amount',
                    render: (val) =>
                      val != null ? amountFormatter(Math.abs(val)) : ''
                  },
                  {
                    key: 'closingBalance',
                    header: 'Closing Balance',
                    render: (val) =>
                      val != null ? amountFormatter(Math.abs(val)) : ''
                  }
                ]}
                footerRows={[
                  {
                    label: 'Grand Total',
                    alignment: 'right',
                    totalDrAmount: totalDr,
                    totalCrAmount: totalCr
                  }
                ]}
              />
            ) : (
              <DataTable
                isLoading={trialBalanceDataLoading}
                onFilteredDataChange={handleFilteredDataChange}
                showColFilter={false}
                columns={summaryColumns}
                data={tableData}
                footerRows={[
                  {
                    accountName: 'Grand Total: ',
                    openingBalance: '',
                    totalDrAmount: amountFormatter(Math.abs(totalDr)),
                    totalCrAmount: amountFormatter(Math.abs(totalCr)),
                    closingBalance: ''
                  }
                ]}
                isTree={accType === 'c' ? false : true}
                childKey="subTrees"
                actionIcons={isActiveBranchConsolidated ? [] : actionIcons}
                isHeaderSticky={true}
                isFooterSticky={true}
                isExpanded
                canPaginate={false}
                {...(comeBackIdentity
                  ? {
                      highlightValue: comeBackIdentity,
                      highlightKey: 'accountId'
                    }
                  : null)}
              />
            )}
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>trial balance</strong> data
          </p>
        </div>
      )}
    </div>
  );
};

export default TrialBalanceReportPreview;

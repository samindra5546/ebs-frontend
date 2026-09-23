// --- third-party packages ---
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useSearchParams } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import ActivityReportFilter from '@accounting/pages/reports/FilterComponents/ActivityReportFilter';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import {
  buildDrCrColumns,
  buildDrCrExcelGroupRow,
  buildDrCrExcelRows,
  buildDrCrFooterRows,
  buildDrCrGroups,
  buildDrCrPageTotals,
  buildDrCrPdfHeaderRows,
  buildDrCrRows,
  buildDrCrTotalGroups,
  filterByVisibleKeys,
  flattenColumnGroups,
  getZeroTotalColumnKeys,
  getZeroTotalDrCrColumnKeys,
  isDetailsReport,
  REPORT_TYPES,
  resolveFooterLabelKey,
  toFooterRowObjects
} from '@accounting/utils/activityReportColumns';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import {
  getFormattedFileName,
  isEmptyObject
} from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import { postingKeyTypes } from '@/accounting/utils/constants';

// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';

const SupplierWiseBalance = () => {
  const {
    myFilters: hostFilterParams,
    rowIdentity: comeBackIdentity,
    isDeepNavigation,
    navigateTo,
    goBack
  } = useReportNavigation('supplierWiseBalanceFilter');

  const {
    report: { SUPPLIER_BAL_TXT },
    accPayable: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [params, setParams] = useState({});

  // Summary vs Details (Debit/Credit split). Held OUTSIDE `params` on purpose:
  // `params` is the request body, and the two views are two different endpoints
  // rather than one endpoint with a mode flag - so this must never reach the
  // payload. Applied on Preview, alongside the filters it was picked with.
  const [reportType, setReportType] = useState(REPORT_TYPES.SUMMARY);
  const isDetails = isDetailsReport(reportType);
  const balanceEndpoint = isDetails
    ? API.GetSupplierWiseBalanceDrCr
    : API.GetSupplierWiseBalance;

  // Normalised recon-GL groups behind the details view's two-row header. Empty
  // in the summary view, which needs no grouping.
  const [drCrGroups, setDrCrGroups] = useState([]);
  const [isExcelDownloading, setIsExcelDownloading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  // Recon GL columns with a zero grand total start unchecked - the response
  // carries every recon GL the filter asked for, and most periods leave a lot
  // of them empty. The user can check them back on from the settings panel.
  const [hiddenColumnKeys, setHiddenColumnKeys] = useState([]);

  // What the settings panel currently has checked. `null` until DataTable
  // first reports - see filterByVisibleKeys.
  const [visibleColumnKeys, setVisibleColumnKeys] = useState(null);

  const handleVisibleColumnsChange = useCallback((keys) => {
    setVisibleColumnKeys(keys);
  }, []);

  // Columns here are built dynamically from the API response (recon GL
  // codes vary per company), so rather than hardcode keys, match against
  // every flat/primitive field on the row — the same set DataTable's own
  // global search would consider (everything except nested arrays/objects
  // like reconGlWiseBalances).
  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return Object.values(item ?? {}).some((value) => {
      if (value === null || value === undefined || typeof value === 'object')
        return false;
      return value.toString().toLowerCase().includes(lowerSearch);
    });
  };

  // The full-export refetch (getAllData) returns raw API records
  // (accountName/code/reconGlWiseBalances), a different shape from the
  // on-screen transformed rows above, so it needs its own matcher.
  const matchesRawGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    if (item?.accountName?.toLowerCase()?.includes(lowerSearch)) return true;
    if (item?.code?.toLowerCase()?.includes(lowerSearch)) return true;
    // `balance` in the summary response, `debitAmount`/`creditAmount` in the
    // details one - check all three so an amount typed into the search box
    // narrows the export in either view.
    return (item?.reconGlWiseBalances ?? []).some((bal) =>
      [bal?.balance, bal?.debitAmount, bal?.creditAmount].some((amount) =>
        amount?.toString().toLowerCase().includes(lowerSearch)
      )
    );
  };

  const fixedColumns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'Supplier Name',
        accessorKey: 'supplierName',
        size: 200,
        minSize: 150
      },
      {
        header: 'Agency Code',
        accessorKey: 'agencyCode',
        size: 150,
        minSize: 120
      }
    ],
    [page, size]
  );

  const [tableColumn, setTableColumn] = useState(fixedColumns);
  const [uiTabFooter, setUiTabFooter] = useState([]);

  // The visible LEAF columns, in render order - what every export iterates.
  const [exportColumns, setExportColumns] = useState([]);
  // One row in the summary view, two in details (recon GL over Debit|Credit).
  const [pdfHeaderRows, setPdfHeaderRows] = useState([]);
  const [pdfRow, setPdfRow] = useState([]);
  const [pdfTotal, setPdfTotal] = useState([]);

  const [pageTotal, setPageTotal] = useState([]);
  const [tableRows, setTableRows] = useState({
    data: [],
    totalPages: 1,
    totalRecords: 1
  });

  const titleText = 'Suppler Wise Activity Report';
  const subTitleDateRange = `Date Range: ${dateFormatter(params?.fromDate) || ''} - ${dateFormatter(params?.toDate) || ''}`;

  const handleAccordion0Toggle = () => {
    if (dataLoading) return;
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    if (dataLoading) return;
    setIsAccordion1Open(!isAccordion1Open);
  };

  const activeBranch = getActiveBranch();

  const [selectedPaymentModes, setSelectedPaymentModes] = useState([]);
  const accountSubTypesQuery = selectedPaymentModes?.length
    ? selectedPaymentModes.map((id) => `&accountSubTypes=${id}`).join('')
    : '';

  const { data: reconGLList } = useGET(
    `${API.SP_CODE_DD}?isOnlyReconGL=false&reconGlFor=${postingKeyTypes.Vendor}&branchIds=${activeBranch?.branchId}${accountSubTypesQuery}`,
    null,
    !!activeBranch?.branchId
  );

  const TransactionTypeDropDown = useMemo(() => {
    return (
      reconGLList?.data?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id,
        code: item?.code
      })) ?? []
    );
  }, [reconGLList]);

  const handleAmountButtonClick = (item, reconGlName) => {
    let reconGlId = [];
    if (reconGlName?.toLowerCase()?.startsWith('total')) {
      const match = reconGlName?.match(/\[(.*?)\]/);
      reconGlId = match ? match[1].split(',').map(Number) : [];
    } else {
      const foundIndicator = item?.reconGlWiseBalances?.find(
        (item) => item?.reconGlName === reconGlName
      )?.reconGlId;
      reconGlId = foundIndicator !== undefined ? [foundIndicator] : [];
    }

    const formData = {
      supplierId: item?.accountId,
      supplierName: item?.accountName,
      supplierNumber: item?.code,
      accountNumber: item?.code,
      documentTypeIds: [],
      reconGlIds: reconGlId,
      fromDate: params?.fromDate,
      toDate: params?.toDate,
      filteringAccountType: 1
    };

    navigateTo('/general-ledger-report', {
      targetFilterKey: 'generalLedgerReportFilter',
      targetFilters: formData,
      selfFilters: params,
      selfRowIdentity: item?.accountId
    });
  };

  const HoverButton = ({ value, row, item, isBS }) => {
    if (value === '-') return <span>{value}</span>;

    return isBS ? (
      <button
        className="border-0 bg-transparent p-0"
        style={{
          textDecoration: 'underline',
          cursor: 'pointer',
          color: '#0056b3'
        }}
        // onMouseEnter={(e) => {
        //   e.target.style.color = '#0056b3';
        //   e.target.style.textDecoration = 'underline';
        // }}
        // onMouseLeave={(e) => {
        //   e.target.style.textDecoration = 'none';
        //   e.target.style.color = '#000';
        // }}
        onClick={() => handleAmountButtonClick(row, `${item?.reconGlName}`)}>
        {value}
      </button>
    ) : (
      <span>{value}</span>
    );
  };

  const getLabelByCode = (code) => {
    const item = TransactionTypeDropDown?.find((item) => item?.code === code);
    return item ? item?.label : null;
  };

  // The details view resolves a column's header by recon GL ID - see
  // drCrGroupKey. Falls back to whatever the entry itself carries so an ID
  // missing from the dropdown still renders a named column rather than a blank.
  const getLabelById = (item) =>
    TransactionTypeDropDown?.find((option) => option?.value === item?.reconGlId)
      ?.label ??
    (item?.reconGlName
      ? `${item?.reconGlName} (${item?.reconGlNo})`
      : (item?.reconGlName ?? ''));

  // Keyed by recon GL ID, never by name - the same rule the details view
  // already follows (`drCrGroupKey`). `reconGlName` is a display string and is
  // neither unique nor dot-free: two recon GLs can share one name (seen in
  // production: "Hub Consumables" as both 10051105021 and 10051404009), which
  // gave TanStack two columns with the same id and React two children with the
  // same key - leaving orphaned <th>/<td> nodes that survived into the NEXT
  // render, so the details view inherited a stray leading header cell and every
  // group header sat one column left of its own Debit/Credit pair. A dotted
  // name ("Other Misc. Expense") was read by TanStack as a deep accessor path
  // (empty cells) and had its column id rewritten to `..._...`, so it could
  // never be matched by `defaultHiddenColumns`. A GUID closes both.
  const getKeyForIndicator = (item) =>
    item?.reconGlId
      ? `reconGl_${item?.reconGlId}`
      : item?.reconGlName?.substring(0, 7);

  const supplierIdentity = (item) => ({
    supplierNumber: item?.accountNumber,
    supplierName: item?.accountName,
    agencyCode: item?.code
  });

  /**
   * Details view: one two-column group per recon GL (Debit | Credit), plus the
   * trailing Total Dr / Total Cr columns. Those two are synthesised - unlike
   * the summary response, the details one carries no roll-up entry inside
   * grandTotalBalance and puts the figures in flat fields instead.
   */
  const applyDetailsResponse = (apiData, filteredGrandTotal) => {
    // Header by recon GL ID, not by code: the details response nulls out
    // reconGlName/reconGlNo for a GL with no activity, so a code lookup returns
    // nothing for exactly the columns that still have to render.
    const groups = [
      ...buildDrCrGroups(filteredGrandTotal, { headerOf: getLabelById }),
      ...buildDrCrTotalGroups(apiData)
    ];

    setDrCrGroups(groups);
    setTableColumn([...fixedColumns, ...buildDrCrColumns(groups)]);
    setHiddenColumnKeys(getZeroTotalDrCrColumnKeys(groups));
    setPageTotal(buildDrCrPageTotals(apiData?.pageWiseBalance, { groups }));

    return buildDrCrRows(apiData?.accountWiseBalanceDetails, {
      identityOf: supplierIdentity,
      formatAmount: amountFormatter,
      groups
    });
  };

  const onSuccess = (message, data) => {
    const apiData = data?.data;

    //------------------------------ Creating columns ------------------------------

    const filteredGrandTotal =
      apiData?.grandTotalBalance?.filter(
        (item) =>
          params?.reconGlIds?.find((id) => id === item?.reconGlId) ||
          item?.reconGlName?.toLowerCase()?.startsWith('total')
      ) || [];

    if (isDetails) {
      setTableRows({
        data: applyDetailsResponse(apiData, filteredGrandTotal),
        totalPages: data?.totalPages || 1,
        totalRecords: data?.totalRecords || 1
      });
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
      return;
    }

    setDrCrGroups([]);

    const grandTotalKeys = filteredGrandTotal.map(getKeyForIndicator);

    const createColumn = (item) => {
      return {
        header: item?.reconGlId
          ? getLabelByCode(item?.reconGlNo)
          : item?.reconGlName?.substring(0, 7) === 'TotalCr'
            ? 'Total Cr'
            : 'Total Dr',
        accessorKey: getKeyForIndicator(item),
        value: item?.balance,
        glID: item?.reconGlId,
        minSize: parseInt(getLabelByCode(item?.reconGlNo)?.length * 7) || 50,
        meta: {
          align: 'right'
        },
        cell: ({ getValue, row }) => {
          const isBS =
            row?.original?.reconGlWiseBalances?.filter(
              (rowItem) => rowItem?.reconGlId === item?.reconGlId
            )[0]?.statementType === 'BS';

          return (
            <HoverButton
              value={getValue()}
              row={row?.original}
              item={item}
              isBS={isBS}
            />
          );
        }
      };
    };

    const sortedDynamicColumns = filteredGrandTotal
      ?.map(createColumn)
      // .sort((a, b) => (a.key === 'balance' ? -1 : b.key === 'balance' ? 1 : 0));
      ?.sort((a, b) => {
        if (a.key === 'TotalCr' && b.key === 'TotalDr') return 1;
        if (a.key === 'TotalDr' && b.key === 'TotalCr') return -1;

        return 0;
      });

    setTableColumn([...fixedColumns, ...sortedDynamicColumns]);
    setHiddenColumnKeys(getZeroTotalColumnKeys(sortedDynamicColumns));

    //------------------------------ Page total calculation ------------------------------
    const pageWiseMap = new Map(
      apiData?.pageWiseBalance?.map((item) => [
        getKeyForIndicator(item),
        item?.balance
      ]) || []
    );

    const sortedPageTotal = grandTotalKeys
      .map((key) => ({
        label:
          key === 'balance'
            ? 'Balance'
            : key === 'TotalCr'
              ? 'Total Cr'
              : key === 'TotalDr'
                ? 'Total Dr'
                : `SPGL ${
                    filteredGrandTotal?.find(
                      (item) => getKeyForIndicator(item) === key
                    )?.reconGlName ?? ''
                  } Balance`,
        key,
        value: pageWiseMap.get(key) || '',
        className: 'text-end'
      }))
      // .sort((a, b) => (a.key === 'balance' ? -1 : b.key === 'balance' ? 1 : 0));
      ?.sort((a, b) => {
        if (a.key === 'TotalCr' && b.key === 'TotalDr') return 1;
        if (a.key === 'TotalDr' && b.key === 'TotalCr') return -1;

        return 0;
      });

    setPageTotal(sortedPageTotal);

    //------------------------------ Creating rows ------------------------------
    const dynamicRows =
      apiData?.accountWiseBalanceDetails?.map((item) => {
        const temp = {
          ...item,
          supplierNumber: item?.accountNumber,
          supplierName: item?.accountName,
          agencyCode: item?.code
        };

        if (item?.reconGlWiseBalances?.length > 0) {
          item?.reconGlWiseBalances?.forEach((itemBalance) => {
            const balanceValue = itemBalance?.reconGlId
              ? displayAmount(itemBalance?.balance)
              : amountFormatter(Math.abs(itemBalance?.balance));
            temp[getKeyForIndicator(itemBalance)] = balanceValue;
          });
        }
        return temp;
      }) || [];

    setTableRows({
      data: dynamicRows,
      totalPages: data?.totalPages || 1,
      totalRecords: data?.totalRecords || 1
    });

    setIsAccordion0Open(false);
    setIsAccordion1Open(true);
  };

  const { mutate: filterPageWith, isLoading: dataLoading } = usePost(
    balanceEndpoint,
    onSuccess
  );

  const displayAmount = (amount) => {
    if (!amount || isNaN(amount) || parseFloat(amount) === 0) {
      return '-';
    }

    const formattedAmount = amountFormatter(Math.abs(amount));
    return amount > 0 ? `${formattedAmount} Dr.` : `${formattedAmount} Cr.`;
  };

  // One loader for both slow operations on this page - the report fetch and the
  // Excel export's full-result refetch. Driven declaratively off the two
  // loading flags rather than paired Swal.fire()/Swal.close() calls, so an
  // early return, a thrown request or a failed mutation can never leave the
  // dialog stuck open. The two never overlap, so one title is enough.
  useLoadingSwal(
    dataLoading || isExcelDownloading,
    isExcelDownloading ? 'Generating Excel Report' : 'Preparing Report'
  );

  useEffect(() => {
    if (!isEmptyObject(params)) filterPageWith(params);
  }, [params]);

  useEffect(() => {
    if (!isEmptyObject(hostFilterParams)) {
      setParams(hostFilterParams);
      setPage(hostFilterParams?.pageNumber);
      setSize(hostFilterParams?.pageSize);
    }
  }, [hostFilterParams]);

  const [queryParams] = useSearchParams();
  useEffect(() => {
    const encoded = queryParams.get('data');
    const parsed = JSON.parse(decodeURIComponent(encoded));

    if (!isEmptyObject(parsed)) {
      setParams(parsed);
      setPage(parsed?.pageNumber);
      setSize(parsed?.pageSize);
    }
  }, [queryParams]);

  const setQuery = (searchParam) => {
    const {
      toDate = '',
      fromDate = '',
      accountIds = [],
      reconGlIds = [],
      isIgnoreZero = true,
      // Read off the form but deliberately NOT spread into formData below - it
      // selects the endpoint, not a payload field.
      reportType: selectedReportType = REPORT_TYPES.SUMMARY
    } = searchParam;

    setReportType(selectedReportType);

    const formData = {
      toDate: formatDate(toDate),
      fromDate: formatDate(fromDate),
      accountIds: accountIds?.map((item) => item.value),
      reconGlIds: reconGlIds?.map((item) => item.value),
      isIgnoreZero,
      pageSize: 20,
      pageNumber: 1
    };

    setPage(1);
    setSize(20);
    setParams(formData);
  };

  const handlePageChange = (pageNumber) => {
    setParams((prev) => ({ ...prev, pageNumber: pageNumber }));
    setPage(pageNumber);
  };

  const handlePageSizeChange = (pageSize) => {
    setParams((prev) => ({ ...prev, pageSize: pageSize }));
    setSize(pageSize);
  };

  const getTotalRows = (columnsArr, totalsArr) => {
    const keys1 = columnsArr?.map((item) => item?.accessorKey);
    const keys2 = totalsArr?.map((item) => item?.key);

    const matchingKeys = keys1?.filter((key) => keys2?.includes(key));
    const nonMatchingKeys = [...new Set([...keys1, ...keys2])]?.filter(
      (key) => !matchingKeys?.includes(key)
    );

    const pageTotals = matchingKeys.map((key) => {
      const foundItem = totalsArr.find((item) => item?.key === key);
      return {
        text: foundItem
          ? foundItem?.key === 'TotalCr' || foundItem?.key === 'TotalDr'
            ? amountFormatter(Math.abs(foundItem.value))
            : displayAmount(foundItem.value)
          : '',
        alignment: 'right',
        accessorKey: key
      };
    });

    const grandTotals = matchingKeys.map((key) => {
      const foundItem = columnsArr.find((item) => item?.accessorKey === key);
      return {
        text: foundItem
          ? foundItem?.accessorKey === 'TotalCr' ||
            foundItem?.accessorKey === 'TotalDr'
            ? amountFormatter(Math.abs(foundItem.value))
            : displayAmount(foundItem.value)
          : '',
        alignment: 'right',
        bold: true,
        accessorKey: key
      };
    });

    return [
      [
        ...Array.from({ length: nonMatchingKeys?.length }, (_, index) =>
          index === 0
            ? {
                text: 'Sub Total:',
                alignment: 'right',
                colSpan: nonMatchingKeys?.length
              }
            : {}
        ),
        ...pageTotals
      ],
      [
        ...Array.from({ length: nonMatchingKeys?.length }, (_, index) =>
          index === 0
            ? {
                text: 'Grand Total:',
                alignment: 'right',
                bold: true,
                colSpan: nonMatchingKeys?.length
              }
            : {}
        ),
        ...grandTotals
      ]
    ];
  };

  useEffect(() => {
    // Export the columns the screen is showing, not the full column set.
    // Flattened first: in the details view a recon GL is a GROUP whose real
    // columns sit one level down, and every output below works in leaves.
    const tableColumnWithoutSL = filterByVisibleKeys(
      flattenColumnGroups(tableColumn),
      visibleColumnKeys
    )?.filter((col) => col?.accessorKey !== 'sl');

    const headerStyle = {
      bold: true,
      alignment: 'center',
      // alignment: /^.*balance.*$/i.test(item?.label) ? 'right' : 'center',
      // Sourced from the active theme's light variant rather than hardcoded:
      // '#14a5ab' was the pre-rebrand teal, so these headers kept the old brand
      // colour after --primary changed. REPORT_PRIMARY_TEXT is contrast-derived
      // from the background, so the label stays readable whatever it becomes.
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    };

    // Details gets a two-row header (recon GL over Debit|Credit); summary keeps
    // its single row.
    const headerRows = isDetails
      ? buildDrCrPdfHeaderRows(tableColumnWithoutSL, drCrGroups, headerStyle)
      : [
          tableColumnWithoutSL?.map((item) => ({
            text: item?.header,
            ...headerStyle
          }))
        ];

    const tempPDFrow = tableRows?.data
      ?.filter((row) => matchesGlobalFilter(row, globalFilter))
      ?.map((row) => {
        const eachRow = tableColumnWithoutSL?.map((col) => ({
          text: row[col?.accessorKey],
          // alignment: /^.*balance.*$/i.test(col?.key) ? 'right' : 'left'
          // Read off the column's own `meta.align` rather than regexing its key.
          // The key no longer carries the word "Balance" (see
          // getKeyForIndicator), and the details view's leaf keys never did -
          // so the regex silently left-aligned amounts in both.
          alignment: col?.meta?.align === 'right' ? 'right' : 'left'
        }));
        return eachRow;
      });

    // The page totals must be narrowed to the visible columns too, not just
    // the columns: the footer builder derives the "Sub Total:" label's colSpan
    // from the keys present in ONE list but not the other, so a hidden column
    // left in the totals would be counted as a label column and the footer row
    // would carry more cells than the table has columns.
    const visiblePageTotal = filterByVisibleKeys(
      pageTotal,
      visibleColumnKeys,
      (item) => item?.key
    );

    // Details amounts carry no Dr./Cr. suffix - the column they sit under
    // already says which side they are.
    const transformedFooter = isDetails
      ? buildDrCrFooterRows(
          tableColumnWithoutSL,
          visiblePageTotal,
          amountFormatter
        )
      : getTotalRows(tableColumnWithoutSL, visiblePageTotal);

    const footerLabelKey = resolveFooterLabelKey(
      ['agencyCode', 'supplierName'],
      tableColumnWithoutSL
    );

    setExportColumns(tableColumnWithoutSL);
    setPdfHeaderRows(headerRows);
    setPdfRow(tempPDFrow);
    setPdfTotal(transformedFooter);
    setUiTabFooter(
      isDetails
        ? toFooterRowObjects(transformedFooter, footerLabelKey)
        : prepareUItableFooter(transformedFooter, footerLabelKey)
    );
  }, [
    tableColumn,
    tableRows,
    globalFilter,
    visibleColumnKeys,
    isDetails,
    drCrGroups
  ]);

  // `labelKey` is resolved from the columns still visible rather than pinned to
  // agencyCode - that column can itself be unchecked, and the label would then
  // be written under a key the table no longer renders.
  const prepareUItableFooter = (dataArray, labelKey) => {
    return dataArray.map((rowArr) => {
      const obj = {};
      rowArr.forEach((cell, idx) => {
        if (idx === 0 && cell?.text) {
          if (labelKey) obj[labelKey] = cell?.text;
        } else if (cell?.accessorKey) {
          obj[cell.accessorKey] = cell?.text;
        }
      });
      return obj;
    });
  };

  const docDef = createDocDef(
    {
      pageOrientation: 'landscape',
      content: [
        {
          fontSize: 8,
          table: {
            widths: ['*', 85, 85],
            body: [
              [
                {
                  text: `${titleText}`,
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
                  alignment: 'right'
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
            // Two rows in the details view (recon GL over Debit|Credit), so
            // both repeat on every page - a continuation page showing bare
            // "Debit"/"Credit" with no GL above them is unreadable.
            headerRows: pdfHeaderRows?.length || 1,
            widths: Array.from(
              { length: exportColumns?.length },
              (_, index) => (index === 0 ? '*' : 60)
              // index > 1 ? 70 : '*'
            ),
            body: [...pdfHeaderRows, ...pdfRow, ...pdfTotal]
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

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const getAllData = async () => {
    if (isEmptyObject(params)) return [];
    const { data = [], totalRecords = 1 } = tableRows;

    if (totalRecords <= params?.pageSize) {
      return { records: data };
    }

    try {
      const fullResponse = await accountingAxiosInstance.post(balanceEndpoint, {
        ...params,
        pageNumber: 1,
        pageSize: totalRecords
      });
      return {
        records: fullResponse?.data?.data?.data?.accountWiseBalanceDetails || []
      };
    } catch (error) {
      setIsExcelDownloading(false);
      console.error(error);
    }
  };

  const handleExportExcel = async () => {
    setIsExcelDownloading(true);
    const allData = await getAllData();

    const xlColumns = filterByVisibleKeys(
      flattenColumnGroups(tableColumn),
      visibleColumnKeys
    )?.filter((dt) => dt?.accessorKey !== 'sl');

    // Details: the Debit/Credit split IS the two columns, so each leaf is one
    // spreadsheet column carrying a plain number - no Dr./Cr. side column is
    // needed, the header says it.
    //
    // Summary: a recon GL column becomes TWO spreadsheet columns - the number,
    // then its Dr./Cr. side - so the amount stays a real number Excel can
    // total, instead of the "1,234.00 Dr." text the screen shows.
    const dynamicColumnDecoration = isDetails
      ? (xlColumns?.map((item) => ({
          key: item?.accessorKey,
          label: item?.header,
          // Balance keeps its sign - see formatSignedBalance. Stripping it
          // would make a credit balance indistinguishable from a debit one in
          // the sheet, and break any SUM over the column.
          grandTotal: item?.meta?.signed
            ? parseFloat(item?.value)
            : Math.abs(parseFloat(item?.value)),
          // The two fixed identity columns carry no amount.
          format: item?.value === undefined ? undefined : '#,##0.00'
        })) ?? [])
      : xlColumns?.flatMap((item) => {
          let temp = [];
          if (item?.glID) {
            temp = [
              {
                key: item?.accessorKey,
                label: item?.header,
                grandTotal: Math.abs(parseFloat(item?.value)),
                format: '#,##0.00'
                // width: 30
              },
              {
                key: `${item?.accessorKey}Type`,
                label: '',
                grandTotal: parseFloat(item?.value) >= 0 ? 'Dr.' : 'Cr.'
              }
            ];
          } else {
            temp = [
              {
                key: item?.accessorKey,
                label: item?.header,
                grandTotal: Math.abs(parseFloat(item?.value)),
                format:
                  item?.accessorKey === 'TotalDr' ||
                  item?.accessorKey === 'TotalCr'
                    ? '#,##0.00'
                    : undefined
                // width: 30
              }
            ];
          }
          return temp;
        }) || [];

    const filteredRecords =
      allData?.records?.filter((item) =>
        matchesRawGlobalFilter(item, globalFilter)
      ) ?? [];

    const dynamicXLrows = isDetails
      ? buildDrCrExcelRows(filteredRecords, {
          identityOf: supplierIdentity,
          groups: drCrGroups
        })
      : filteredRecords?.map((item) => {
          const temp = {
            supplierName: item?.accountName,
            agencyCode: item?.code
          };

          if (item?.reconGlWiseBalances?.length > 0) {
            item?.reconGlWiseBalances?.forEach((itemBalance) => {
              const key = getKeyForIndicator(itemBalance);
              const balance = parseFloat(itemBalance?.balance);
              temp[key] = Math.abs(balance);

              if (!itemBalance?.reconGlId) return;
              if (balance >= 0) temp[`${key}Type`] = 'Dr.';
              else temp[`${key}Type`] = 'Cr.';
            });
          }
          return temp;
        });

    const grandTotalObj = dynamicColumnDecoration?.reduce((acc, item) => {
      acc[item?.key] = item?.grandTotal === 0 ? '0.00' : item?.grandTotal || '';
      return acc;
    }, {});
    const footerLabelKey = resolveFooterLabelKey(
      ['agencyCode', 'supplierName'],
      xlColumns
    );
    const grandTotalRow = [
      {
        ...grandTotalObj,
        ...(footerLabelKey ? { [footerLabelKey]: 'Grand Total: ' } : {})
      }
    ];

    const topHeaders = [
      [
        {
          title: titleText,
          colspan: dynamicColumnDecoration?.length,
          align: 'center',
          fontSize: 12,
          bold: true
        }
      ],
      [
        {
          title: subTitleDateRange,
          colspan: dynamicColumnDecoration?.length,
          fontSize: 10,
          align: 'right'
        }
      ],
      [],
      // Details only: the merged recon-GL band that sits directly above the
      // "Debit"/"Credit" labels, matching the table's own two-row header.
      // Dropped entirely in the summary view, which has no groups.
      ...(isDetails
        ? [
            buildDrCrExcelGroupRow(dynamicColumnDecoration, drCrGroups, {
              align: 'center',
              bold: true,
              fontSize: 10,
              bgColor: REPORT_PRIMARY_BG,
              fontColor: REPORT_PRIMARY_TEXT
            })
          ]
        : [])
    ];

    exportStyledXL({
      topHeaders: topHeaders,
      treeData: dynamicXLrows || [],
      filename: getFormattedFileName(titleText) || '',
      decorationStyle: dynamicColumnDecoration,
      extraRow: grandTotalRow,
      // The param is `setIsLoading` - passing the setter under its own name
      // lands it on an ignored key, so exportStyledXL's finally never resets
      // the flag: the loader stays up and the export button stays disabled
      // for the rest of the session.
      setIsLoading: setIsExcelDownloading
    });
  };

  return (
    <>
      <AccPageTitle
        activeMenu={SUPPLIER_BAL_TXT}
        motherMenu={TITLE_TEXT}
        pageContent={SUPPLIER_BAL_TXT}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{titleText} Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <ActivityReportFilter
                    setFields={setQuery}
                    TransactionTypeDropDown={TransactionTypeDropDown}
                    onPaymentModeChange={setSelectedPaymentModes}
                    {...(!isEmptyObject(hostFilterParams) && {
                      filteringParams: {
                        ...hostFilterParams,
                        fromDate: hostFilterParams?.fromDate || '',
                        toDate: hostFilterParams?.toDate || ''
                      }
                    })}
                    {...(!isEmptyObject(params) && {
                      filteringParams: {
                        ...params,
                        fromDate: params?.fromDate || '',
                        toDate: params?.toDate || ''
                      }
                    })}
                  />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion1Toggle}>
                  <span className="fs-5 fw-bold">{titleText} </span>
                </AccordionHeader>
                <AccordionBody>
                  <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
                    {!isEmptyObject(params) && (
                      <>
                        {/* Every column can be unchecked from the settings
                            panel, and an export with no columns is a pdfmake /
                            ExcelJS error rather than an empty file. */}
                        {/* PDF/print hidden: the details view's Debit/Credit
                            pairs make the table far wider than a landscape
                            page, so the export ran off the sheet. Commented
                            rather than removed - printPDF and docDef are
                            intact, so re-enabling is just uncommenting this
                            block. */}
                        {/* <CommonTooltip text={'PDF'}>
                          <button
                            onClick={() => printPDF(docDef, titleText)}
                            className={`btn btn-success shadow sharp me-1`}
                            disabled={
                              dataLoading ||
                              isExcelDownloading ||
                              !exportColumns?.length
                            }>
                            <BsFiletypePdf className="fs-3" />
                          </button>
                        </CommonTooltip> */}

                        <CommonTooltip text={'Excel'}>
                          <button
                            onClick={handleExportExcel}
                            className={`btn btn-info shadow sharp me-1`}
                            disabled={
                              dataLoading ||
                              isExcelDownloading ||
                              !exportColumns?.length
                            }>
                            <SiMicrosoftexcel className="fs-3" />
                          </button>
                        </CommonTooltip>
                      </>
                    )}
                  </div>

                  <div className="my-3 text-end pe-1">{subTitleDateRange}</div>

                  <DataTable
                    isLoading={dataLoading}
                    columns={tableColumn}
                    data={tableRows?.data?.length > 0 ? tableRows?.data : []}
                    page={page}
                    size={size}
                    setPage={handlePageChange}
                    setSize={handlePageSizeChange}
                    totalPages={tableRows?.totalPages}
                    totalRecords={tableRows?.totalRecords}
                    footerRows={uiTabFooter?.length > 0 ? uiTabFooter : []}
                    onFilteredDataChange={handleFilteredDataChange}
                    defaultHiddenColumns={hiddenColumnKeys}
                    onVisibleColumnsChange={handleVisibleColumnsChange}
                    showColFilter={false}
                    isHeaderSticky={true}
                    isFooterSticky={true}
                    {...(comeBackIdentity
                      ? {
                          highlightValue: comeBackIdentity,
                          highlightKey: 'accountId'
                        }
                      : null)}
                  />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </>
  );
};

export default SupplierWiseBalance;

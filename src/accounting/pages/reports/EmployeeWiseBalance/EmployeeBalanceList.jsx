// --- third-party packages ---
import { useCallback, useEffect, useMemo, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import usePost from '@accounting/hooks/use-post.hook';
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
  resolveFooterLabelKey,
  toFooterRowObjects
} from '@accounting/utils/activityReportColumns';
import {
  getFormattedFileName,
  isEmptyObject
} from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import amountFormatter from '@accounting/utils/other-text';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';

// --- local ---
import {
  buildFooterRows,
  buildRows,
  getKeyForIndicator,
  rollupHeader,
  selectVisibleBalances,
  sortRollupsLast,
  toTableFooterRows
} from './employeeBalanceColumns';

/**
 * Result table for the Employee Activity Report, plus its PDF/Excel exports.
 *
 * Owns the request so the page shell stays declarative: it is handed `params`
 * and reports back through `onLoaded` / `onDrillDown`. Every column beyond the
 * three fixed ones is derived at runtime - see employeeBalanceColumns.js, which
 * all three outputs (table, PDF, Excel) share so they cannot disagree.
 */

// Search is matched against the row's own flat fields rather than a fixed key
// list, because the column set is dynamic - the same set DataTable's global
// search considers (everything except nested arrays/objects).
const matchesGlobalFilter = (item, search) => {
  if (!search?.trim()) return true;
  const needle = search.trim().toLowerCase();
  return Object.values(item ?? {}).some((value) => {
    if (value === null || value === undefined || typeof value === 'object')
      return false;
    return value.toString().toLowerCase().includes(needle);
  });
};

// The full-export refetch returns RAW API records (accountName / code /
// reconGlWiseBalances), a different shape from the transformed on-screen rows,
// so it needs its own matcher - otherwise a filtered export silently ignores
// whatever the user typed in the search box.
const matchesRawGlobalFilter = (item, search) => {
  if (!search?.trim()) return true;
  const needle = search.trim().toLowerCase();
  if (item?.accountName?.toLowerCase()?.includes(needle)) return true;
  if (item?.code?.toLowerCase()?.includes(needle)) return true;
  // `balance` in the summary response, `debitAmount`/`creditAmount` in the
  // details one - check all three so an amount typed into the search box
  // narrows the export in either view.
  return (item?.reconGlWiseBalances ?? []).some((balance) =>
    [balance?.balance, balance?.debitAmount, balance?.creditAmount].some(
      (amount) => amount?.toString().toLowerCase().includes(needle)
    )
  );
};

const EmployeeBalanceList = ({
  params,
  page,
  size,
  onPageChange,
  onPageSizeChange,
  reconGlOptions = [],
  reportType,
  titleText,
  highlightValue,
  onLoaded,
  onDrillDown,
  onLoadingChange
}) => {
  const [globalFilter, setGlobalFilter] = useState('');
  const [isExcelDownloading, setIsExcelDownloading] = useState(false);

  const [dynamicColumns, setDynamicColumns] = useState([]);
  const [pageTotals, setPageTotals] = useState([]);
  // Normalised recon-GL groups behind the details view's two-row header. Empty
  // in the summary view, which needs no grouping.
  const [drCrGroups, setDrCrGroups] = useState([]);
  const [tableRows, setTableRows] = useState({
    data: [],
    totalPages: 1,
    totalRecords: 1
  });

  const isDetails = isDetailsReport(reportType);

  // The report type picks an ENDPOINT rather than a payload flag - the details
  // response splits every balance into debitAmount/creditAmount, and is served
  // from its own route.
  const balanceEndpoint = isDetails
    ? API.GetEmployeeWiseBalanceDrCr
    : API.GetEmployeeWiseBalance;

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

  const subTitleDateRange = `Date Range: ${dateFormatter(params?.fromDate) || ''} - ${dateFormatter(params?.toDate) || ''}`;

  const reconGlLabel = (code) =>
    reconGlOptions?.find((item) => item?.code === code)?.label ?? null;

  // The details view resolves a column's header by recon GL ID - see
  // drCrGroupKey. It cannot use the code above: the details response nulls out
  // reconGlName/reconGlNo for a GL with no activity, so a code lookup returns
  // nothing for exactly the columns that still have to render. Falls back to
  // whatever the entry itself carries, so an ID missing from the dropdown still
  // renders a named column rather than a blank one.
  const reconGlLabelById = (item) =>
    reconGlOptions?.find((option) => option?.value === item?.reconGlId)
      ?.label ??
    (item?.reconGlName
      ? `${item?.reconGlName} (${item?.reconGlNo})`
      : (item?.reconGlName ?? ''));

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
        header: 'Employee Name',
        accessorKey: 'employeeName',
        size: 200,
        minSize: 150
      },
      {
        header: 'Employee Code',
        accessorKey: 'employeeCode',
        size: 150,
        minSize: 120
      }
    ],
    [page, size]
  );

  /**
   * A balance cell is a drill-down link only for a Balance Sheet recon GL -
   * a P&L figure has no employee-wise ledger to open.
   */
  const BalanceCell = ({ value, row, balance }) => {
    const isDrillable =
      value !== '-' &&
      row?.reconGlWiseBalances?.find(
        (item) => item?.reconGlId === balance?.reconGlId
      )?.statementType === 'BS';

    if (!isDrillable) return <span>{value}</span>;

    return (
      <button
        type="button"
        className="border-0 bg-transparent p-0"
        // style={{
        //   textDecoration: 'underline',
        //   cursor: 'pointer',
        //   color: '#0056b3'
        // }}

        onClick={() => {}}>
        {value}
      </button>
    );
  };

  const employeeIdentity = (item) => ({
    employeeNumber: item?.accountNumber,
    employeeName: item?.accountName,
    employeeCode: item?.code
  });

  /**
   * Details view: one two-column group per recon GL (Debit | Credit), plus the
   * trailing Total Dr / Total Cr columns. Those two are synthesised - unlike
   * the summary response, the details one carries no roll-up entry inside
   * grandTotalBalance and puts the figures in flat fields instead.
   */
  const applyDetailsResponse = (apiData, visibleBalances) => {
    const groups = [
      ...buildDrCrGroups(visibleBalances, { headerOf: reconGlLabelById }),
      ...buildDrCrTotalGroups(apiData)
    ];

    setDrCrGroups(groups);
    setDynamicColumns(buildDrCrColumns(groups));
    setHiddenColumnKeys(getZeroTotalDrCrColumnKeys(groups));
    setPageTotals(buildDrCrPageTotals(apiData?.pageWiseBalance, { groups }));

    return buildDrCrRows(apiData?.accountWiseBalanceDetails, {
      identityOf: employeeIdentity,
      formatAmount: amountFormatter,
      groups
    });
  };

  const onSuccess = (_message, response) => {
    const apiData = response?.data;

    const visibleBalances = selectVisibleBalances(
      apiData?.grandTotalBalance,
      params?.reconGlIds
    );

    if (isDetails) {
      setTableRows({
        data: applyDetailsResponse(apiData, visibleBalances),
        totalPages: response?.totalPages || 1,
        totalRecords: response?.totalRecords || 1
      });
      onLoaded?.();
      return;
    }

    setDrCrGroups([]);

    // Each column carries its own grand total in `value` - the footer's
    // "Grand Total" row reads it straight back off the column definition.
    const columns = visibleBalances
      .map((balance) => ({
        header: balance?.reconGlId
          ? reconGlLabel(balance?.reconGlNo)
          : rollupHeader(balance?.reconGlName),
        accessorKey: getKeyForIndicator(balance),
        value: balance?.balance,
        glID: balance?.reconGlId,
        minSize:
          parseInt(reconGlLabel(balance?.reconGlNo)?.length * 7, 10) || 50,
        meta: { align: 'right' },
        cell: ({ getValue, row }) => (
          <BalanceCell
            value={getValue()}
            row={row?.original}
            balance={balance}
          />
        )
      }))
      .sort(sortRollupsLast);

    setDynamicColumns(columns);
    setHiddenColumnKeys(getZeroTotalColumnKeys(columns));

    const pageWiseMap = new Map(
      (apiData?.pageWiseBalance ?? []).map((item) => [
        getKeyForIndicator(item),
        item?.balance
      ])
    );

    setPageTotals(
      columns.map((column) => ({
        key: column?.accessorKey,
        value: pageWiseMap.get(column?.accessorKey) ?? ''
      }))
    );

    setTableRows({
      data: buildRows(apiData?.accountWiseBalanceDetails),
      totalPages: response?.totalPages || 1,
      totalRecords: response?.totalRecords || 1
    });

    onLoaded?.();
  };

  const { mutate: filterPageWith, isLoading: dataLoading } = usePost(
    balanceEndpoint,
    onSuccess
  );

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    onLoadingChange?.(dataLoading);
  }, [dataLoading, onLoadingChange]);

  const tableColumns = useMemo(
    () => [...fixedColumns, ...dynamicColumns],
    [fixedColumns, dynamicColumns]
  );

  // Header/body/footer for the PDF, and the footer the on-screen table shows.
  // Recomputed when the search box changes so an export always reflects what is
  // visible - the gap that made downloads disagree with the screen elsewhere.
  const { exportColumns, pdfHeaderRows, pdfRows, pdfFooter, tableFooterRows } =
    useMemo(() => {
      // Export the columns the screen is showing, not the full column set.
      // Flattened first: in the details view a recon GL is a GROUP whose real
      // columns sit one level down, and every output below works in leaves.
      const columnsWithoutSL = filterByVisibleKeys(
        flattenColumnGroups(tableColumns),
        visibleColumnKeys
      ).filter((column) => column?.accessorKey !== 'sl');

      const headerStyle = {
        bold: true,
        alignment: 'center',
        // Sourced from the active theme's light variant rather than hardcoded:
        // '#14a5ab' was the pre-rebrand teal, so these headers kept the old
        // brand colour after --primary changed. REPORT_PRIMARY_TEXT is
        // contrast-derived from the background, so the label stays readable
        // whatever it becomes.
        color: REPORT_PRIMARY_TEXT,
        fillColor: REPORT_PRIMARY_BG,
        border: [false, false, false, false]
      };

      // Details gets a two-row header (recon GL over Debit|Credit); summary
      // keeps its single row.
      const headerRows = isDetails
        ? buildDrCrPdfHeaderRows(columnsWithoutSL, drCrGroups, headerStyle)
        : [
            columnsWithoutSL.map((column) => ({
              text: column?.header,
              ...headerStyle
            }))
          ];

      const body = (tableRows?.data ?? [])
        .filter((row) => matchesGlobalFilter(row, globalFilter))
        .map((row) =>
          columnsWithoutSL.map((column) => ({
            text: row[column?.accessorKey],
            // Read off the column's own `meta.align` rather than regexing its
            // key. The key no longer carries the word "Balance" (see
            // getKeyForIndicator), and the details view's leaf keys never did -
            // so the regex silently left-aligned amounts in both.
            alignment: column?.meta?.align === 'right' ? 'right' : 'left'
          }))
        );

      // The page totals must be narrowed to the visible columns too, not just
      // the columns: the footer builder derives the "Sub Total:" label's
      // colSpan from the keys present in ONE list but not the other, so a
      // hidden column left in the totals would be counted as a label column and
      // the footer row would carry more cells than the table has columns.
      const visiblePageTotals = filterByVisibleKeys(
        pageTotals,
        visibleColumnKeys,
        (item) => item?.key
      );

      // Details amounts carry no Dr./Cr. suffix - the column they sit under
      // already says which side they are.
      const footer = isDetails
        ? buildDrCrFooterRows(
            columnsWithoutSL,
            visiblePageTotals,
            amountFormatter
          )
        : buildFooterRows(columnsWithoutSL, visiblePageTotals);

      const labelKey = resolveFooterLabelKey(
        ['employeeCode', 'employeeName'],
        columnsWithoutSL
      );

      return {
        exportColumns: columnsWithoutSL,
        pdfHeaderRows: headerRows,
        pdfRows: body,
        pdfFooter: footer,
        tableFooterRows: isDetails
          ? toFooterRowObjects(footer, labelKey)
          : toTableFooterRows(footer, labelKey)
      };
    }, [
      tableColumns,
      tableRows,
      pageTotals,
      globalFilter,
      visibleColumnKeys,
      isDetails,
      drCrGroups
    ]);

  const printPDF = () => {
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
                    text: titleText,
                    colSpan: 3,
                    alignment: 'center',
                    style: 'header'
                  },
                  {},
                  {}
                ],
                [
                  { text: subTitleDateRange, colSpan: 3, alignment: 'right' },
                  {},
                  {}
                ]
              ]
            },
            layout: {
              hLineColor: (i, node) =>
                i === 0 || i === node.table.body.length ? 'black' : 'gray',
              vLineColor: (i, node) =>
                i === 0 || i === node.table.widths.length ? 'black' : 'gray'
            }
          },
          { text: '.', color: '#fff' },
          {
            fontSize: 8,
            table: {
              // Two rows in the details view (recon GL over Debit|Credit), so
              // both repeat on every page - a continuation page showing bare
              // "Debit"/"Credit" with no GL above them is unreadable.
              headerRows: pdfHeaderRows?.length ?? 1,
              widths: Array.from(
                { length: exportColumns?.length },
                (_, index) => (index === 0 ? '*' : 60)
              ),
              body: [...pdfHeaderRows, ...pdfRows, ...pdfFooter]
            },
            layout: { hLineColor: 'gray', vLineColor: 'gray' }
          }
        ]
      },
      titleText
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(titleText)}.pdf`);
  };

  /**
   * Excel covers the WHOLE result, not just the page on screen, so anything
   * beyond one page is refetched with pageSize = totalRecords.
   */
  const getAllRecords = async () => {
    if (isEmptyObject(params)) return [];
    const { data = [], totalRecords = 1 } = tableRows;

    if (totalRecords <= params?.pageSize) return data;

    try {
      const response = await accountingAxiosInstance.post(balanceEndpoint, {
        ...params,
        pageNumber: 1,
        pageSize: totalRecords
      });
      return response?.data?.data?.data?.accountWiseBalanceDetails ?? [];
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const handleExportExcel = async () => {
    setIsExcelDownloading(true);
    const records = await getAllRecords();

    const visibleDynamicColumns = filterByVisibleKeys(
      flattenColumnGroups(dynamicColumns),
      visibleColumnKeys
    );

    // Details: the Debit/Credit split IS the two columns, so each leaf is one
    // spreadsheet column carrying a plain number - no Dr./Cr. side column is
    // needed, the header says it.
    //
    // Summary: a recon GL column becomes TWO spreadsheet columns - the number,
    // then its Dr./Cr. side - so the amount stays a real number that Excel can
    // total, instead of the "1,234.00 Dr." text the screen shows. The roll-ups
    // are already one-sided and stay single columns.
    const decoration = isDetails
      ? visibleDynamicColumns.map((column) => ({
          key: column?.accessorKey,
          label: column?.header,
          // Balance keeps its sign - see formatSignedBalance. Stripping it
          // would make a credit balance indistinguishable from a debit one in
          // the sheet, and break any SUM over the column.
          grandTotal: column?.meta?.signed
            ? parseFloat(column?.value)
            : Math.abs(parseFloat(column?.value)),
          format: '#,##0.00'
        }))
      : visibleDynamicColumns.flatMap((column) => {
          const amount = {
            key: column?.accessorKey,
            label: column?.header,
            grandTotal: Math.abs(parseFloat(column?.value)),
            format: '#,##0.00'
          };

          if (!column?.glID) return [amount];

          return [
            amount,
            {
              key: `${column?.accessorKey}Type`,
              label: '',
              grandTotal: parseFloat(column?.value) >= 0 ? 'Dr.' : 'Cr.'
            }
          ];
        });

    const fixedDecoration = filterByVisibleKeys(
      [
        { key: 'employeeName', label: 'Employee Name', width: 30 },
        { key: 'employeeCode', label: 'Employee Code', width: 20 }
      ],
      visibleColumnKeys,
      (column) => column?.key
    );
    const fullDecoration = [...fixedDecoration, ...decoration];

    const filteredRecords = records.filter((item) =>
      matchesRawGlobalFilter(item, globalFilter)
    );

    const rows = isDetails
      ? buildDrCrExcelRows(filteredRecords, {
          identityOf: employeeIdentity,
          groups: drCrGroups
        })
      : filteredRecords.map((item) => {
          const row = {
            employeeName: item?.accountName,
            employeeCode: item?.code
          };

          (item?.reconGlWiseBalances ?? []).forEach((balance) => {
            const key = getKeyForIndicator(balance);
            const value = parseFloat(balance?.balance);
            row[key] = Math.abs(value);
            if (balance?.reconGlId)
              row[`${key}Type`] = value >= 0 ? 'Dr.' : 'Cr.';
          });

          return row;
        });

    // The label cannot be pinned to employeeCode - the user may have unchecked
    // it, and it would then be written under a key no column matches.
    const footerLabelKey = resolveFooterLabelKey(
      ['employeeCode', 'employeeName'],
      filterByVisibleKeys(fixedColumns, visibleColumnKeys)
    );

    const grandTotalRow = [
      {
        ...decoration.reduce((acc, item) => {
          acc[item.key] =
            item?.grandTotal === 0 ? '0.00' : item?.grandTotal || '';
          return acc;
        }, {}),
        ...(footerLabelKey ? { [footerLabelKey]: 'Grand Total: ' } : {})
      }
    ];

    const topHeaders = [
      [
        {
          title: titleText,
          colspan: fullDecoration.length,
          align: 'center',
          fontSize: 12,
          bold: true
        }
      ],
      [
        {
          title: subTitleDateRange,
          colspan: fullDecoration.length,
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
            buildDrCrExcelGroupRow(fullDecoration, drCrGroups, {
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
      topHeaders,
      treeData: rows,
      filename: getFormattedFileName(titleText) || '',
      decorationStyle: fullDecoration,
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
      <div className="d-flex justify-content-end gap-2 mb-3">
        {!isEmptyObject(params) && (
          <>
            {/* Every column can be unchecked from the settings panel, and
                an export with no columns is a pdfmake / ExcelJS error rather
                than an empty file. */}
            {/* PDF/print hidden: the details view's Debit/Credit pairs make
                the table far wider than a landscape page, so the export ran off
                the sheet. Commented rather than removed - printPDF and its
                doc-def below are intact, so re-enabling is just uncommenting
                this block. */}
            {/* <CommonTooltip text="PDF">
              <button
                type="button"
                onClick={printPDF}
                className="btn btn-success shadow sharp me-1"
                disabled={
                  dataLoading || isExcelDownloading || !exportColumns?.length
                }>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip> */}

            <CommonTooltip text="Excel">
              <button
                type="button"
                onClick={handleExportExcel}
                className="btn btn-info shadow sharp me-1"
                disabled={
                  dataLoading || isExcelDownloading || !exportColumns?.length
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
        columns={tableColumns}
        data={tableRows?.data ?? []}
        page={page}
        size={size}
        setPage={onPageChange}
        setSize={onPageSizeChange}
        totalPages={tableRows?.totalPages}
        totalRecords={tableRows?.totalRecords}
        footerRows={tableFooterRows?.length > 0 ? tableFooterRows : []}
        onFilteredDataChange={handleFilteredDataChange}
        defaultHiddenColumns={hiddenColumnKeys}
        onVisibleColumnsChange={handleVisibleColumnsChange}
        showColFilter={false}
        isHeaderSticky={true}
        isFooterSticky={true}
        {...(highlightValue
          ? { highlightValue, highlightKey: 'accountId' }
          : null)}
      />
    </>
  );
};

export default EmployeeBalanceList;

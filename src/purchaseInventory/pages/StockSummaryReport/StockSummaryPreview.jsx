// --- third-party packages ---
import { useCallback, useMemo, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsFiletypePdf } from 'react-icons/bs';
import { MdHistory } from 'react-icons/md';
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';

// --- local ---
import {
  buildStockTree,
  EXCEL_COLUMNS,
  flattenStockTree,
  getColumns,
  NODE_TYPE,
  PDF_COLUMN_WIDTHS,
  PDF_HEADER,
  pruneStockTree,
  toPdfRow
} from './stockSummaryReport.config';

const StockSummaryPreview = ({ params = {} }) => {
  // `rowIdentity` is the product the user drilled into; coming back, its row is
  // highlighted - the same behaviour as the other reports.
  const { rowIdentity, navigateTo } = useReportNavigation(
    'stockReportPageFilter'
  );
  const { hasViewPermission } = useAccessPermission();
  const { LIST } = BREADCRUMB_TEXT.stockSummaryReport;

  const [excelLoading, setExcelLoading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  // The report is NOT paginated: one request returns the whole
  // category > sub category > product tree.
  const { data, isLoading } = useGET(
    API.STOCK_REPORT_CATEGORY_WISE,
    params,
    hasViewPermission
  );

  const report = data?.data;
  const tree = useMemo(() => buildStockTree(report), [report]);
  const columns = useMemo(() => getColumns(), []);

  // DataTable's "Search all columns..." box filters the on-screen tree; the
  // exports apply the same match on the raw tree so they follow what is shown
  // (see project memory: datatable-filter-export-gap.md).
  const exportRows = () => {
    const search = globalFilter?.trim().toLowerCase();
    const matches = (product) =>
      Object.values(product ?? {}).some(
        (value) =>
          value !== null &&
          value !== undefined &&
          typeof value !== 'object' &&
          value.toString().toLowerCase().includes(search)
      );
    return flattenStockTree(search ? pruneStockTree(tree, matches) : tree);
  };

  // Opens the product's stock moves; the warehouse filter travels with it.
  const handleHistory = (row) =>
    navigateTo(`/stock-report/history/${row?.productId}`, {
      targetFilterKey: 'stockHistoryPageFilter',
      targetFilters: { warehouseId: params?.warehouseId },
      selfFilters: params,
      selfRowIdentity: row?.productId
    });

  const actionIcons = [
    {
      icon: <MdHistory color="white" size={16} />,
      handler: handleHistory,
      bgColor: 'btn-success',
      tooltip: 'History',
      // Only a product has a stock history, not a category or sub category.
      isShow: ({ original }) => original?.nodeType === NODE_TYPE.PRODUCT
    }
  ];

  const printPdf = () => {
    const header = PDF_HEADER.map((text) => ({
      text,
      bold: true,
      fillColor: '#eeeeee'
    }));

    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        sideMargin: 20,
        content: [
          { text: LIST, style: 'header', alignment: 'center' },
          {
            fontSize: 7,
            table: {
              headerRows: 1,
              widths: PDF_COLUMN_WIDTHS,
              body: [header, ...exportRows().map(toPdfRow)]
            },
            layout: { hLineColor: 'gray', vLineColor: 'gray' }
          }
        ]
      },
      LIST
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(LIST)}.pdf`);
  };

  /**
   * The API sends every measure as a STRING ("500.00"). `exportStyledXL`
   * applies `numFmt` but never coerces the value, so ExcelJS would write text
   * (left-aligned, not summable). Which columns are numeric comes from
   * EXCEL_COLUMNS itself, so the two cannot drift apart.
   */
  const numericExcelKeys = EXCEL_COLUMNS.filter((column) => column.format).map(
    (column) => column.key
  );

  const toExcelNumber = (value) => {
    if (value === null || value === undefined || value === '') return null;
    const numeric = parseFloat(String(value).replace(/,/g, ''));
    return Number.isFinite(numeric) ? numeric : null;
  };

  const handleExportExcel = () => {
    const rows = exportRows().map((row) => ({
      ...row,
      // Indent by level so the hierarchy survives in a flat sheet.
      name: `${'    '.repeat(row.depth)}${row.name ?? ''}`,
      ...Object.fromEntries(
        numericExcelKeys.map((key) => [key, toExcelNumber(row?.[key])])
      )
    }));

    exportStyledXL({
      treeData: rows,
      filename: getFormattedFileName(LIST),
      decorationStyle: EXCEL_COLUMNS,
      topHeaders: [
        [
          {
            title: LIST,
            colspan: EXCEL_COLUMNS.length,
            align: 'center',
            fontSize: 12,
            bold: true
          }
        ],
        []
      ],
      setIsLoading: setExcelLoading
    });
  };

  if (!hasViewPermission) return <UnauthorizedError />;

  return (
    <div>
      <div className="d-flex justify-content-end align-items-center gap-2 mb-3">
        <CommonTooltip text={'PDF'}>
          <button
            type="button"
            onClick={printPdf}
            className="btn btn-success shadow sharp me-1"
            disabled={isLoading || tree.length === 0}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>

        <CommonTooltip text={'Excel'}>
          <button
            type="button"
            onClick={handleExportExcel}
            className="btn btn-info shadow sharp me-1"
            disabled={isLoading || excelLoading || tree.length === 0}>
            <SiMicrosoftexcel className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <DataTable
        isLoading={isLoading}
        columns={columns}
        data={tree}
        isTree
        childKey="children"
        renderFirstColumHeaderName
        {...(rowIdentity
          ? { highlightValue: rowIdentity, highlightKey: 'productId' }
          : null)}
        rowClassName={(original) =>
          original?.nodeType === NODE_TYPE.PRODUCT ? '' : 'fw-bold'
        }
        isExpanded
        canPaginate={false}
        actionIcons={actionIcons}
        onFilteredDataChange={handleFilteredDataChange}
        showColFilter={false}
        isHeaderSticky={true}
      />
    </div>
  );
};

export default StockSummaryPreview;

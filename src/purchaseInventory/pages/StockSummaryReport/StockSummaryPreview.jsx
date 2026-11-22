// --- third-party packages ---
import { useCallback, useEffect, useMemo, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsFiletypePdf } from 'react-icons/bs';
import { FaList } from 'react-icons/fa';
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
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  getColumns,
  PDF_HEADER,
  PDF_COLUMN_WIDTHS
} from './stockSummaryReport.config';

const StockSummaryPreview = ({ params = {} }) => {
  const { hasViewPermission } = useAccessPermission();
  const { LIST } = BREADCRUMB_TEXT.stockSummaryReport;

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [excelLoading, setExcelLoading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

  // A new filter submission from StockSummaryFilter should always restart
  // pagination at page 1, otherwise a narrower result set can end up on a
  // page number past its own totalPages.
  useEffect(() => {
    setPage(1);
  }, [params]);

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  // DataTable's own "Search all columns..." box only filters the on-screen
  // page - PDF/Excel export re-derive from the same current-page rows, so
  // apply the same match here or the export would silently ignore whatever
  // the user typed in (see project memory: datatable-filter-export-gap.md).
  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return Object.values(item ?? {}).some((value) => {
      if (value === null || value === undefined || typeof value === 'object')
        return false;
      return value.toString().toLowerCase().includes(lowerSearch);
    });
  };

  const { data, isLoading } = useGET(
    API.STOCK_REPORT_SUMMARY + `?PageNumber=${page}&PageSize=${size}`,
    params,
    hasViewPermission
  );

  const columns = useMemo(() => getColumns(page, size), [page, size]);

  // Row action — controller endpoint isn't built yet, so this just logs the
  // row for now; will be wired up to a real stock-history view later.
  // const handleHistory = (item) => {
  //   // eslint-disable-next-line no-console
  //   console.log('Stock history for:', item);
  // };

  // const actionIcons = [
  //   {
  //     icon: <FaList color="white" size={14} />,
  //     handler: handleHistory,
  //     bgColor: 'btn-success',
  //     tooltip: 'History',
  //     isShow: () => true
  //   }
  // ];

  const printPdf = () => {
    const header = PDF_HEADER.map((text) => ({
      text,
      bold: true,
      fillColor: '#eeeeee'
    }));

    const reportRows = (data?.data?.data ?? []).filter((row) =>
      matchesGlobalFilter(row, globalFilter)
    );

    const rows = reportRows.map((item) => [
      item?.productName ?? '',
      item?.sku ?? '',
      item?.warehouseName ?? '',
      item?.uomName ?? '',
      amountFormatter(item?.unitCost),
      amountFormatter(item?.onHand),
      amountFormatter(item?.reserved),
      amountFormatter(item?.freeToUse),
      amountFormatter(item?.incoming),
      amountFormatter(item?.outgoing),
      amountFormatter(item?.totalValue)
    ]);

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
              body: [header, ...rows]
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

  const excelDecoration = [
    { key: 'productName', label: 'Product Name', width: 25 },
    { key: 'sku', label: 'SKU', width: 15 },
    { key: 'warehouseName', label: 'Warehouse', width: 20 },
    { key: 'uomName', label: 'UOM', width: 12 },
    { key: 'unitCost', label: 'Unit Cost', format: '#,##0.00', width: 14 },
    { key: 'onHand', label: 'On Hand', format: '#,##0.00', width: 14 },
    { key: 'reserved', label: 'Reserved', format: '#,##0.00', width: 14 },
    {
      key: 'freeToUse',
      label: 'Free to Use',
      format: '#,##0.00',
      width: 14
    },
    { key: 'incoming', label: 'Incoming', format: '#,##0.00', width: 14 },
    { key: 'outgoing', label: 'Outgoing', format: '#,##0.00', width: 14 },
    {
      key: 'totalValue',
      label: 'Total Value',
      format: '#,##0.00',
      width: 16
    }
  ];

  /**
   * The API sends every measure as a STRING ("500.00", "9.00"). `exportStyledXL`
   * applies `numFmt` but — unlike the older `exportToExcel` path — never coerces
   * the cell value, so ExcelJS writes text: left-aligned, not summable, and
   * sorted lexicographically ("9.00" above "500.00"). Coerce here.
   *
   * Which columns are numeric is derived from `excelDecoration` itself, so the
   * two can't drift apart.
   */
  const numericExcelKeys = excelDecoration
    .filter((column) => column.format)
    .map((column) => column.key);

  const toExcelNumber = (value) => {
    const numeric = parseFloat(String(value ?? '').replace(/,/g, ''));
    return Number.isFinite(numeric) ? numeric : 0;
  };

  const handleExportExcel = () => {
    const reportRows = (data?.data?.data ?? [])
      .filter((row) => matchesGlobalFilter(row, globalFilter))
      .map((row) => ({
        ...row,
        ...Object.fromEntries(
          numericExcelKeys.map((key) => [key, toExcelNumber(row?.[key])])
        )
      }));

    exportStyledXL({
      treeData: reportRows,
      filename: getFormattedFileName(LIST),
      decorationStyle: excelDecoration,
      topHeaders: [
        [
          {
            title: LIST,
            colspan: excelDecoration.length,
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
            disabled={isLoading}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>

        <CommonTooltip text={'Excel'}>
          <button
            type="button"
            onClick={handleExportExcel}
            className="btn btn-info shadow sharp me-1"
            disabled={isLoading || excelLoading}>
            <SiMicrosoftexcel className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <DataTable
        isLoading={isLoading}
        columns={columns}
        data={data?.data?.data ?? []}
        page={page}
        setPage={setPage}
        size={size}
        setSize={setSize}
        totalPages={data?.data?.totalPages}
        totalRecords={data?.data?.totalRecords}
        // actionIcons={actionIcons}
        onFilteredDataChange={handleFilteredDataChange}
        showColFilter={false}
        isHeaderSticky={true}
      />
    </div>
  );
};

export default StockSummaryPreview;

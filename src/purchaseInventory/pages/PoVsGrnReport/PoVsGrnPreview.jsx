// --- third-party packages ---
import { useCallback, useMemo, useState } from 'react';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import {
  downloadReportExcel,
  downloadReportPdf
} from '@purchaseInventory/Utils/purchaseReportExports';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';

// --- local ---
import {
  EXCEL_COLUMNS,
  EXCEL_FORMATTERS,
  PDF_COLUMN_WIDTHS,
  PDF_HEADER,
  getColumns,
  toPdfRow
} from './poVsGrnReport.config';

const PoVsGrnPreview = ({ params = {} }) => {
  const { hasViewPermission } = useAccessPermission();
  const { LIST } = BREADCRUMB_TEXT.poVsGrnReport;

  const [excelLoading, setExcelLoading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  // The date range is mandatory, so hold the request until the filter has run.
  const hasRequiredFilters = Boolean(params?.startDate && params?.endDate);

  const { data, isLoading } = useGET(
    API.PO_VS_GRN_REPORT,
    params,
    hasViewPermission && hasRequiredFilters
  );

  // Flat array — this endpoint has no pagination envelope.
  const rows = useMemo(() => data?.data ?? [], [data]);

  const columns = useMemo(() => getColumns(), []);

  /**
   * DataTable's "Search all columns" box filters only what is on screen, so the
   * exports apply the same match — otherwise a download would silently ignore
   * what the user typed (see project memory: datatable-filter-export-gap.md).
   */
  const exportRows = useMemo(() => {
    const search = globalFilter?.trim().toLowerCase();
    if (!search) return rows;

    return rows.filter((row) =>
      Object.values(row ?? {}).some((value) => {
        if (value === null || value === undefined || typeof value === 'object')
          return false;
        return value.toString().toLowerCase().includes(search);
      })
    );
  }, [rows, globalFilter]);

  const printPdf = () =>
    downloadReportPdf({
      title: LIST,
      header: PDF_HEADER,
      columnWidths: PDF_COLUMN_WIDTHS,
      rows: exportRows,
      toPdfRow,
      // 11 columns need a smaller face than the 8pt default to fit landscape.
      fontSize: 7
    });

  const handleExportExcel = () =>
    downloadReportExcel({
      title: LIST,
      columns: EXCEL_COLUMNS,
      rows: exportRows,
      formatters: EXCEL_FORMATTERS,
      setIsLoading: setExcelLoading
    });

  if (!hasViewPermission) return <UnauthorizedError />;

  return (
    <div>
      <div className="d-flex justify-content-end align-items-center gap-2 mb-3">
        <CommonTooltip text={'PDF'}>
          <button
            type="button"
            onClick={printPdf}
            className="btn btn-success shadow sharp me-1"
            disabled={isLoading || exportRows.length === 0}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>

        <CommonTooltip text={'Excel'}>
          <button
            type="button"
            onClick={handleExportExcel}
            className="btn btn-info shadow sharp me-1"
            disabled={isLoading || excelLoading || exportRows.length === 0}>
            <SiMicrosoftexcel className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <DataTable
        isLoading={isLoading}
        columns={columns}
        data={rows}
        canPaginate={false}
        onFilteredDataChange={handleFilteredDataChange}
        showColFilter={false}
        isHeaderSticky={true}
      />
    </div>
  );
};

export default PoVsGrnPreview;

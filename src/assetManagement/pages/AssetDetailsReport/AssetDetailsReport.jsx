// --- third-party packages ---
import { useCallback, useMemo, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { toSupplierOptions } from '@assetManagement/pages/AssetMaintenance/AssetMaintenance.config';
import { stableStringify } from '@assetManagement/Utils/assetCommon';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import amountFormatter from '@accounting/utils/other-text';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import AssetDetailsReportFilter from './AssetDetailsReportFilter';
import {
  getColumns,
  PDF_HEADER,
  PDF_COLUMN_WIDTHS
} from './AssetDetailsReport.config';

const AssetDetailsReport = () => {
  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetDetailsReport;

  // The GetAll params of the last Generate Report; null until then, so
  // nothing is requested before the user asks for it.
  const [params, setParams] = useState(null);
  const [isFilterOpen, setIsFilterOpen] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [excelLoading, setExcelLoading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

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

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const { data: statusRes } = useGET(
    API.ASSET_STATUS_DROPDOWN,
    null,
    hasViewPermission
  );
  const statusOptions = statusRes?.data ?? [];

  // Supplier list comes from the accounting service, active suppliers only.
  const { data: supplierRes } = useAccountingGET(
    `${ACCOUNTING_API.SUPPLIER_DD}?active=true`,
    null,
    hasViewPermission
  );
  const supplierOptions = useMemo(
    () => toSupplierOptions(supplierRes?.data),
    [supplierRes]
  );

  const { data, isLoading, refetch } = useGET(
    API.ASSET_DETAILS_REPORT_LIST + `?PageNumber=${page}&PageSize=${size}`,
    params,
    hasViewPermission && Boolean(params)
  );

  const columns = useMemo(() => getColumns(page, size), [page, size]);

  const handleGenerate = (nextParams) => {
    setPage(1);
    // Generating again with nothing changed leaves the request identical, so
    // React Query would answer from cache: fetch again explicitly.
    if (stableStringify(nextParams) === stableStringify(params)) refetch();
    setParams(nextParams);
    setIsFilterOpen(false);
    setIsPreviewOpen(true);
  };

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
      item?.assetName ?? '',
      item?.glName ?? '',
      item?.parentGl ?? '',
      item?.unitCode ?? '',
      amountFormatter(item?.costPerUnit),
      amountFormatter(item?.basePrice),
      item?.paymentModeName ?? '',
      dateFormatter(item?.acquisitionDate) || '',
      item?.supplierName ?? '',
      item?.brand ?? '',
      item?.model ?? '',
      item?.serialNo ?? '',
      amountFormatter(item?.depreciationRate),
      amountFormatter(item?.accumulatedDepreciation),
      amountFormatter(item?.writtenDownValue)
    ]);

    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        // Narrower side margins (default is 40pt) so the 15-column table has
        // more usable width to work with - see pdfBaseConfiguration.js's
        // sideMargin option.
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

  // Same shape as the other report previews (CustomerWiseBalance.jsx,
  // GeneralReportDetails.jsx) - exportStyledXL gives a title row above the
  // table, a colored/bold header row, and a frozen (sticky) header, none of
  // which the plain exportToExcel util provides.
  const excelDecoration = [
    { key: 'assetName', label: 'Asset Name', width: 25 },
    { key: 'glName', label: 'GL Name', width: 20 },
    { key: 'parentGl', label: 'Parent GL', width: 22 },
    { key: 'unitCode', label: 'Unit Code', width: 18 },
    {
      key: 'costPerUnit',
      label: 'Cost/Unit',
      format: '#,##0.00',
      width: 15
    },
    {
      key: 'basePrice',
      label: 'Base Price',
      format: '#,##0.00',
      width: 15
    },
    {
      key: 'paymentModeName',
      label: 'Payment Mode',
      align: 'center',
      width: 15
    },
    {
      key: 'acquisitionDate',
      label: 'Acquisition Date',
      align: 'center',
      width: 16,
      render: (row) => dateFormatter(row?.acquisitionDate) || ''
    },
    { key: 'supplierName', label: 'Supplier', width: 20 },
    { key: 'brand', label: 'Brand', width: 12 },
    { key: 'model', label: 'Model', width: 15 },
    { key: 'serialNo', label: 'Serial No', width: 16 },
    {
      key: 'depreciationRate',
      label: 'Dep. Rate',
      format: '#,##0.00',
      width: 12
    },
    {
      key: 'accumulatedDepreciation',
      label: 'Acc. Depreciation',
      format: '#,##0.00',
      width: 18
    },
    {
      key: 'writtenDownValue',
      label: 'WDV',
      format: '#,##0.00',
      width: 15
    }
  ];

  const handleExportExcel = () => {
    const reportRows = (data?.data?.data ?? []).filter((row) =>
      matchesGlobalFilter(row, globalFilter)
    );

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

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="card p-2 mb-3">
        <Accordion activeKey={isFilterOpen ? '0' : null}>
          <AccordionItem eventKey="0" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={() => setIsFilterOpen((open) => !open)}>
              <span className="fs-5 fw-bold">Asset Details Report Filters</span>
            </AccordionHeader>
            <AccordionBody>
              {hasViewPermission ? (
                <AssetDetailsReportFilter
                  assetGroupOptions={assetGroupOptions}
                  supplierOptions={supplierOptions}
                  statusOptions={statusOptions}
                  onGenerate={handleGenerate}
                />
              ) : (
                <UnauthorizedError />
              )}
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="card p-2 mb-3">
        <Accordion activeKey={isPreviewOpen ? '1' : null}>
          <AccordionItem eventKey="1" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={() => setIsPreviewOpen((open) => !open)}>
              <span className="fs-5 fw-bold">Asset Details Report Preview</span>
            </AccordionHeader>
            <AccordionBody>
              {!params ? (
                <div className="text-center text-muted py-4">
                  Set the filters and press Generate Report.
                </div>
              ) : (
                <>
                  {hasDownloadPermission && (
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
                  )}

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
                    onFilteredDataChange={handleFilteredDataChange}
                    showColFilter={false}
                    isHeaderSticky={true}
                  />
                </>
              )}
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

export default AssetDetailsReport;

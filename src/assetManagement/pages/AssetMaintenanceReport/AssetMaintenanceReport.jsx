// --- third-party packages ---
import React, { useCallback, useMemo, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
// import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
// import pdfMake from 'pdfmake/build/pdfmake.js';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
// import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
// import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';

// --- local ---
import {
  MAINTENANCE_DROPDOWN_TYPE,
  toIsoOrNull,
  toSupplierOptions
} from '../AssetMaintenance/AssetMaintenance.config';
import useMaintenanceEnumOptions from '../AssetMaintenance/useMaintenanceEnumOptions';
import {
  EXCEL_DECORATION,
  // PDF_COLUMN_WIDTHS,
  // PDF_HEADER,
  getColumns,
  getSearchFields,
  toAssetOptions
  // toPdfRow
} from './AssetMaintenanceReport.config';

const AssetMaintenanceReport = () => {
  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.assetMaintenanceReport;

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(true);
  const [searchValues, setSearchValues] = useState({});
  const [queryParams, setQueryParams] = useState({});
  const [assetGroupId, setAssetGroupId] = useState('');
  const [assetId, setAssetId] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [excelLoading, setExcelLoading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  // DataTable's "Search all columns..." box only filters the on-screen page,
  // and both exports re-derive from those same current-page rows - so the
  // same match is applied here or a download would silently ignore whatever
  // was typed in (project memory: datatable-filter-export-gap.md).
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

  const { data: assetInfoRes, isLoading: assetsLoading } = useGET(
    `${API.ASSET_INFO_BY_GROUP}/${assetGroupId}`,
    null,
    Boolean(assetGroupId) && hasViewPermission
  );
  const assetOptions = useMemo(
    () => toAssetOptions(assetInfoRes?.data),
    [assetInfoRes]
  );

  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    hasViewPermission
  );
  const vendorOptions = useMemo(
    () => toSupplierOptions(supplierRes?.data),
    [supplierRes]
  );

  const maintenanceTypeOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.MAINTENANCE_TYPE,
    hasViewPermission
  );
  const workOrderStatusOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.WORK_ORDER_STATUS,
    hasViewPermission
  );
  const warrantyStatusOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.WARRANTY_STATUS,
    hasViewPermission
  );

  const selectedAssetName = useMemo(
    () =>
      assetOptions.find((asset) => String(asset?.assetId) === String(assetId))
        ?.assetName ?? '',
    [assetOptions, assetId]
  );

  const searchFields = getSearchFields({
    assetGroupOptions,
    assetOptions,
    maintenanceTypeOptions,
    workOrderStatusOptions,
    warrantyStatusOptions,
    vendorOptions,
    assetsLoading,
    hasAssetGroup: Boolean(assetGroupId),
    selectedAssetName
  });

  const handleSelectedData = (name, data) => {
    if (name === 'AssetId') setAssetId(data?.id ?? '');
    if (name === 'AssetGroupId') {
      setAssetGroupId(data?.id ?? '');
      setAssetId('');
    }
  };

  // Mirrors the Trial Balance flow: a search collapses the filters and opens
  // the preview, so the result is what you are left looking at.
  const handleSearchFieldsValue = (payload) => {
    setIsFilterOpen(false);
    setIsPreviewOpen(true);

    const values = {
      ...payload,
      ...(payload?.MaintenanceDateFrom
        ? { MaintenanceDateFrom: toIsoOrNull(payload.MaintenanceDateFrom) }
        : {}),
      ...(payload?.MaintenanceDateTo
        ? { MaintenanceDateTo: toIsoOrNull(payload.MaintenanceDateTo) }
        : {})
    };

    setSearchValues(values);
    setQueryParams({
      ...values,
      ...(selectedAssetName ? { AssetName: selectedAssetName } : {})
    });
  };

  const isSearching = useIsSearching(queryParams);

  const { data, isLoading, refetch } = useGET(
    API.ASSET_MAINTENANCE_REPORT +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    queryParams,
    hasViewPermission
  );

  const columns = useMemo(
    () =>
      getColumns({
        page,
        size,
        maintenanceTypeOptions,
        warrantyStatusOptions
      }),
    [page, size, maintenanceTypeOptions, warrantyStatusOptions]
  );

  const exportRows = () =>
    (data?.data?.data ?? []).filter((row) =>
      matchesGlobalFilter(row, globalFilter)
    );

  // One docDef feeds both buttons - Print sends it to the browser's print
  // dialog, PDF downloads the same document.
  // const buildDocDef = () => {
  //   const header = PDF_HEADER.map((text) => ({
  //     text,
  //     bold: true,
  //     fillColor: '#eeeeee'
  //   }));

  //   return createDocDef(
  //     {
  //       pageOrientation: 'landscape',
  //       // 20pt sides instead of the 40pt default so 16 columns have more
  //       // usable width - same treatment as AssetDetailsReport.
  //       sideMargin: 20,
  //       content: [
  //         { text: LIST, style: 'header', alignment: 'center' },
  //         {
  //           fontSize: 7,
  //           table: {
  //             headerRows: 1,
  //             widths: PDF_COLUMN_WIDTHS,
  //             body: [header, ...exportRows().map(toPdfRow)]
  //           },
  //           layout: { hLineColor: 'gray', vLineColor: 'gray' }
  //         }
  //       ]
  //     },
  //     LIST
  //   );
  // };

  // const handlePrint = () =>
  //   pdfMake.createPdf(buildDocDef(), undefined, undefined, vfs_fonts).print();

  // const handleDownloadPdf = () =>
  //   pdfMake
  //     .createPdf(buildDocDef(), undefined, undefined, vfs_fonts)
  //     .download(`${getFormattedFileName(LIST)}.pdf`);

  const handleExportExcel = () => {
    exportStyledXL({
      treeData: exportRows(),
      filename: getFormattedFileName(LIST),
      decorationStyle: EXCEL_DECORATION,
      topHeaders: [
        [
          {
            title: LIST,
            colspan: EXCEL_DECORATION.length,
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
            <AccordionHeader onClick={() => setIsFilterOpen(!isFilterOpen)}>
              <span className="fs-5 fw-bold">{`${LIST} Filters`}</span>
            </AccordionHeader>
            <AccordionBody>
              {hasViewPermission ? (
                <CommonFilterFields
                  fields={searchFields}
                  getSearchFieldsValue={handleSearchFieldsValue}
                  handleSelectedData={handleSelectedData}
                  searchValues={searchValues}
                  refetch={refetch}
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
            <AccordionHeader onClick={() => setIsPreviewOpen(!isPreviewOpen)}>
              <span className="fs-5 fw-bold">{`${LIST} Preview`}</span>
            </AccordionHeader>
            <AccordionBody>
              {hasDownloadPermission && (
                <div className="d-flex justify-content-end align-items-center gap-2 mb-3">
                  {/* <CommonTooltip text={'Print'}>
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="btn btn-success shadow sharp me-1"
                      disabled={isLoading}>
                      <BsPrinter className="fs-3" />
                    </button>
                  </CommonTooltip>

                  <CommonTooltip text={'PDF'}>
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      className="btn btn-success shadow sharp me-1"
                      disabled={isLoading}>
                      <BsFiletypePdf className="fs-3" />
                    </button>
                  </CommonTooltip> */}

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

              {hasViewPermission ? (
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
              ) : (
                <UnauthorizedError />
              )}
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

export default AssetMaintenanceReport;

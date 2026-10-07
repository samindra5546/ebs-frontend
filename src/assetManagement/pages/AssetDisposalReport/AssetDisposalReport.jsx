// --- third-party packages ---
import React, { useCallback, useMemo, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { notifyError } from '@accounting/utils/customToast';
import { exportStyledXL } from '@accounting/utils/exportXL';

// --- local ---
import { toIsoOrNull } from '../AssetDisposal/AssetDisposal.config';
import useDisposalEnumOptions from '../AssetDisposal/useDisposalEnumOptions';
import { toAssetOptions } from '../AssetMaintenanceReport/AssetMaintenanceReport.config';
import {
  buildExcelTotalRow,
  buildFooterRows,
  getColumns,
  getExcelDecoration,
  getSearchFields
} from './AssetDisposalReport.config';

// DataTable's "Search all columns..." box filters the on-screen rows; the
// export applies the same match so a download never ignores what was typed
// (project memory: datatable-filter-export-gap.md).
const matchesGlobalFilter = (item, search) => {
  if (!search?.trim()) return true;
  const lowerSearch = search.trim().toLowerCase();
  return Object.values(item ?? {}).some((value) => {
    if (value === null || value === undefined || typeof value === 'object')
      return false;
    return value.toString().toLowerCase().includes(lowerSearch);
  });
};

const AssetDisposalReport = () => {
  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.assetDisposalReport;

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

  // ------------------------------ dropdowns ------------------------------
  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  // Asset Sub Group depends on the chosen Asset Group - same endpoint and
  // mapping as the Asset Maintenance Report.
  const { data: assetInfoRes, isLoading: assetsLoading } = useGET(
    `${API.ASSET_INFO_BY_GROUP}/${assetGroupId}`,
    null,
    Boolean(assetGroupId) && hasViewPermission
  );
  const assetOptions = useMemo(
    () => toAssetOptions(assetInfoRes?.data),
    [assetInfoRes]
  );

  const methodOptions = useDisposalEnumOptions(
    API.ASSET_DISPOSAL_METHOD_DROPDOWN,
    hasViewPermission
  );
  const paymentTypeOptions = useDisposalEnumOptions(
    API.ASSET_SALE_PAYMENT_TYPE_DROPDOWN,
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
    methodOptions,
    paymentTypeOptions,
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

  // A search collapses the filters and opens the preview, so the result is
  // what you are left looking at (same flow as the maintenance report).
  const handleSearchFieldsValue = (payload) => {
    setIsFilterOpen(false);
    setIsPreviewOpen(true);

    const values = {
      ...payload,
      ...(payload?.DisposalDateFrom
        ? { DisposalDateFrom: toIsoOrNull(payload.DisposalDateFrom) }
        : {}),
      ...(payload?.DisposalDateTo
        ? { DisposalDateTo: toIsoOrNull(payload.DisposalDateTo) }
        : {})
    };

    setSearchValues(values);
    setQueryParams({
      ...values,
      ...(selectedAssetName ? { AssetName: selectedAssetName } : {})
    });
  };

  // ------------------------------ report ------------------------------
  const isSearching = useIsSearching(queryParams);

  const { data, isLoading, refetch } = useGET(
    API.ASSET_DISPOSAL_REPORT +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    queryParams,
    hasViewPermission
  );

  const report = data?.data;
  const totals = report?.totals;

  const columns = useMemo(
    () => getColumns({ page, size, methodOptions, paymentTypeOptions }),
    [page, size, methodOptions, paymentTypeOptions]
  );

  const footerRows = useMemo(() => buildFooterRows(totals), [totals]);

  // ------------------------------ export ------------------------------
  // Every row the filters match, not just the visible page - `totals` covers
  // all of them, so a page-only file would never add up to its own total.
  // One request normally (the backend honours a PageSize this large); it
  // pages on only if the backend ever caps the size, so a file is never cut
  // short silently.
  const fetchAllRows = async () => {
    const total = report?.totalRecords ?? 0;
    const rows = [];
    let pageNumber = 1;
    while (rows.length < total) {
      const response = await assetManagementAxiosInstance.get(
        API.ASSET_DISPOSAL_REPORT,
        { params: { ...queryParams, PageNumber: pageNumber, PageSize: total } }
      );
      const pageRows = response?.data?.data?.data ?? [];
      if (!pageRows.length) break;
      rows.push(...pageRows);
      pageNumber += 1;
    }
    return rows;
  };

  const handleExportExcel = async () => {
    setExcelLoading(true);
    try {
      const rows = (await fetchAllRows()).filter((row) =>
        matchesGlobalFilter(row, globalFilter)
      );
      // A typed search narrows the rows, and the backend total no longer
      // describes them - so the grand total only goes in a complete file.
      const isComplete = !globalFilter?.trim();
      const decoration = getExcelDecoration({
        methodOptions,
        paymentTypeOptions
      });

      await exportStyledXL({
        treeData: rows,
        filename: getFormattedFileName(LIST),
        decorationStyle: decoration,
        extraRow: isComplete && totals ? [buildExcelTotalRow(totals)] : [],
        topHeaders: [
          [
            {
              title: LIST,
              colspan: decoration.length,
              align: 'center',
              fontSize: 12,
              bold: true
            }
          ],
          []
        ],
        setIsLoading: setExcelLoading
      });
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Could not export the report.'
      );
      setExcelLoading(false);
    }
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
                  <CommonTooltip text={'Excel'}>
                    <button
                      type="button"
                      onClick={handleExportExcel}
                      className="btn btn-info shadow sharp me-1"
                      data-testid="asset-disposal-report-excel"
                      disabled={
                        isLoading || excelLoading || !report?.totalRecords
                      }>
                      <SiMicrosoftexcel className="fs-3" />
                    </button>
                  </CommonTooltip>
                </div>
              )}

              {hasViewPermission ? (
                <DataTable
                  isLoading={isLoading}
                  columns={columns}
                  data={report?.data ?? []}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  totalPages={report?.totalPages}
                  totalRecords={report?.totalRecords}
                  onFilteredDataChange={handleFilteredDataChange}
                  footerRows={footerRows}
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

export default AssetDisposalReport;

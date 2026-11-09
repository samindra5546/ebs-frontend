// --- third-party packages ---
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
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
import { stableStringify } from '@assetManagement/Utils/assetCommon';
import useGET from '@assetManagement/hooks/use-get.hook';
import useGroupPartyOptions, {
  GROUP_PARTY
} from '@assetManagement/hooks/useGroupPartyOptions';
import useAssetUnitFilterCascade from '@assetManagement/hooks/useAssetUnitFilterCascade';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import useBranches from '@accounting/pages/reports/useBranches';
// import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
// import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';

// --- local ---
import {
  MAINTENANCE_DROPDOWN_TYPE,
  toIsoOrNull
} from '../AssetMaintenance/AssetMaintenance.config';
import useMaintenanceEnumOptions from '../AssetMaintenance/useMaintenanceEnumOptions';
import {
  EXCEL_DECORATION,
  // PDF_COLUMN_WIDTHS,
  // PDF_HEADER,
  getColumns,
  getSearchFields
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

  const {
    hasAssetGroup,
    hasRegistration,
    registrationOptions,
    registrationLoading,
    unitOptions,
    unitLoading,
    assetInfo,
    handleCascadeSelect,
    toReportParams
  } = useAssetUnitFilterCascade(hasViewPermission);

  const [filterAssetGroupId, setFilterAssetGroupId] = useState('');

  const {
    reconGlId: vendorGlId,
    options: vendorOptions,
    isLoading: vendorLoading,
    placeholder: vendorPlaceholder
  } = useGroupPartyOptions(GROUP_PARTY.SUPPLIER, filterAssetGroupId, {
    groupEnabled: hasViewPermission
  });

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

  const selectedAssetName = assetInfo?.assetName ?? '';

  const { operationalBranchesOnly, activeBranch, isActiveBranchConsolidated } =
    useBranches();
  // The filter form lives inside CommonFilterFields, so there is no live
  // watch/setValue to hand over: the hook reads the branches from the last
  // submitted form values (the initial all-branches submit, then each Search).
  // Live branch selection (fed by the Branches field's onChangeCustom), so the
  // currency list follows the ticks like Trial Balance: one selected branch
  // whose currency is not a reporting currency adds that currency. Null until
  // the user ticks something - then the last submitted selection applies.
  const [liveBranchIds, setLiveBranchIds] = useState(null);
  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch: (name) =>
      name === 'branchIds'
        ? (liveBranchIds ?? searchValues?.branchIds)
        : searchValues?.[name],
    setValue: () => {}
  });

  // A submit/clear makes the submitted values the truth again.
  useEffect(() => {
    setLiveBranchIds(null);
  }, [searchValues]);

  // Same defaults as Trial Balance: a consolidated branch starts on BDT, any
  // other branch on its own currency (falling back to the first option).
  const defaultCurrency = useMemo(() => {
    if (!currencyOptions?.length) return null;
    const preferred = isActiveBranchConsolidated
      ? 'bdt'
      : activeBranch?.currencyCode?.toLowerCase();
    return currencyOptions.some((o) => o?.value === preferred)
      ? preferred
      : currencyOptions[0]?.value;
  }, [isActiveBranchConsolidated, currencyOptions, activeBranch?.currencyCode]);

  // Seed the form's currency; a search/auto-submit always carries one too.
  useEffect(() => {
    if (!defaultCurrency) return;
    setSearchValues((prev) =>
      prev?.currencyCode ? prev : { ...prev, currencyCode: defaultCurrency }
    );
  }, [defaultCurrency]);

  const searchFields = getSearchFields({
    assetGroupOptions,
    registrationOptions,
    unitOptions,
    maintenanceTypeOptions,
    workOrderStatusOptions,
    warrantyStatusOptions,
    vendorOptions,
    vendorLoading,
    vendorPlaceholder,
    hasVendorGl: Boolean(vendorGlId),
    registrationLoading,
    unitLoading,
    hasAssetGroup,
    hasRegistration,
    selectedAssetName,
    onCascadeSelect: handleCascadeSelect,
    isConsolidated: isActiveBranchConsolidated,
    branchOptions: operationalBranchesOnly,
    currencyOptions,
    onBranchesChange: setLiveBranchIds
  });

  const handleSelectedData = (name, data) => {
    if (name === 'AssetGroupId') setFilterAssetGroupId(data?.id ?? '');
    handleCascadeSelect(name, data);
  };

  // Mirrors the Trial Balance flow: a search collapses the filters and opens
  // the preview, so the result is what you are left looking at.
  // A currency picked for a branch selection that has since changed may no
  // longer be offered (the radio then shows none) - fall back to the default.
  const isOfferedCurrency = (code) =>
    Boolean(code) && currencyOptions.some((o) => o?.value === code);

  // CommonFilterFields submits once on mount (after it auto-selects branches).
  // That only fills the form - nothing is fetched until the user searches.
  const isInitialSubmitRef = useRef(true);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearchFieldsValue = (payload) => {
    const isInitialSubmit = isInitialSubmitRef.current;
    isInitialSubmitRef.current = false;

    if (!isInitialSubmit) {
      setIsFilterOpen(false);
      setIsPreviewOpen(true);
    }

    const values = {
      ...payload,
      ...(defaultCurrency && !isOfferedCurrency(payload?.currencyCode)
        ? { currencyCode: defaultCurrency }
        : {}),
      ...(payload?.MaintenanceDateFrom
        ? { MaintenanceDateFrom: toIsoOrNull(payload.MaintenanceDateFrom) }
        : {}),
      ...(payload?.MaintenanceDateTo
        ? { MaintenanceDateTo: toIsoOrNull(payload.MaintenanceDateTo) }
        : {})
    };

    setSearchValues(values);
    if (isInitialSubmit) return;

    // Searching with nothing changed leaves the params identical, so React
    // Query would answer from cache and never call the API. Search must always
    // fetch, so refetch explicitly in that case.
    const next = toApiParams(toReportParams(values));
    if (hasSearched && stableStringify(next) === stableStringify(queryParams))
      refetch();
    setQueryParams(next);
    setHasSearched(true);
  };

  // searchValues keeps the form's own shape (branchIds = option objects); the
  // request gets the API shape, like Trial Balance: branch ids as ONE
  // comma-separated value (the selection for a consolidated branch, otherwise
  // the user's own branch) and the currency through toPayloadCurrency (a
  // branch's base currency => omitted, "as booked").
  const toApiParams = ({ branchIds, currencyCode, ...rest }) => {
    const branches = isActiveBranchConsolidated
      ? Array.isArray(branchIds)
        ? branchIds.map((b) => b?.value).join(',')
        : ''
      : (activeBranch?.branchId ?? '');
    const currency = currencyCode ? toPayloadCurrency(currencyCode) : null;
    return {
      ...rest,
      ...(branches ? { BranchIds: branches } : {}),
      ...(currency ? { CurrencyCode: currency } : {})
    };
  };

  // Branches / currency alone are not a search - keep paging on them.
  const isSearching = useIsSearching({
    ...queryParams,
    BranchIds: null,
    CurrencyCode: null
  });

  const {
    data,
    isLoading: isQueryLoading,
    refetch
  } = useGET(
    API.ASSET_MAINTENANCE_REPORT +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    queryParams,
    hasViewPermission && hasSearched
  );

  // A disabled query (before the first Search) stays "loading" in React
  // Query v4 - that must not show the table skeleton.
  const isLoading = isQueryLoading && hasSearched;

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

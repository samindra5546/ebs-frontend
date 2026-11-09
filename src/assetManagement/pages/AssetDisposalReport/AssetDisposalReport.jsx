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
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import { stableStringify } from '@assetManagement/Utils/assetCommon';
import useGET from '@assetManagement/hooks/use-get.hook';
import useAssetUnitFilterCascade from '@assetManagement/hooks/useAssetUnitFilterCascade';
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
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import useBranches from '@accounting/pages/reports/useBranches';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { notifyError } from '@accounting/utils/customToast';
import { exportStyledXL } from '@accounting/utils/exportXL';

// --- local ---
import { toIsoOrNull } from '../AssetDisposal/AssetDisposal.config';
import useDisposalEnumOptions from '../AssetDisposal/useDisposalEnumOptions';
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
  } = useAssetUnitFilterCascade(
    hasViewPermission,
    API.ASSET_REGISTRATION_DROPDOWN
  );

  const methodOptions = useDisposalEnumOptions(
    API.ASSET_DISPOSAL_METHOD_DROPDOWN,
    hasViewPermission
  );
  const paymentTypeOptions = useDisposalEnumOptions(
    API.ASSET_SALE_PAYMENT_TYPE_DROPDOWN,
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

  // A currency picked for a branch selection that has since changed may no
  // longer be offered (the radio then shows none) - fall back to the default.
  const isOfferedCurrency = (code) =>
    Boolean(code) && currencyOptions.some((o) => o?.value === code);

  // CommonFilterFields submits once on mount (after it auto-selects branches).
  // That only fills the form - nothing is fetched until the user searches.
  const isInitialSubmitRef = useRef(true);
  const [hasSearched, setHasSearched] = useState(false);

  const searchFields = getSearchFields({
    assetGroupOptions,
    registrationOptions,
    unitOptions,
    methodOptions,
    paymentTypeOptions,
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

  const handleSelectedData = (name, data) => handleCascadeSelect(name, data);

  // A search collapses the filters and opens the preview, so the result is
  // what you are left looking at (same flow as the maintenance report).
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
      ...(payload?.DisposalDateFrom
        ? { DisposalDateFrom: toIsoOrNull(payload.DisposalDateFrom) }
        : {}),
      ...(payload?.DisposalDateTo
        ? { DisposalDateTo: toIsoOrNull(payload.DisposalDateTo) }
        : {})
    };

    setSearchValues(values);
    if (isInitialSubmit) return;

    // Searching with nothing changed leaves the params identical, so React
    // Query would answer from cache and never call the API. Search must always
    // fetch, so refetch explicitly in that case.
    const next = toApiParams({
      ...toReportParams(values),
      ...(values?.AssetRegistrationId
        ? { AssetRegistrationId: values.AssetRegistrationId }
        : {})
    });
    if (hasSearched && stableStringify(next) === stableStringify(queryParams))
      refetch();
    setQueryParams(next);
    setHasSearched(true);
  };

  // ------------------------------ report ------------------------------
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
    API.ASSET_DISPOSAL_REPORT +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    queryParams,
    hasViewPermission && hasSearched
  );

  // A disabled query (before the first Search) stays "loading" in React
  // Query v4 - that must not show the table skeleton.
  const isLoading = isQueryLoading && hasSearched;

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

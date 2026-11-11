// --- third-party packages ---
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import { toSupplierOptions } from '@assetManagement/pages/AssetMaintenance/AssetMaintenance.config';
import {
  stableStringify,
  toIsoOrNull
} from '@assetManagement/Utils/assetCommon';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import useBranches from '@accounting/pages/reports/useBranches';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import amountFormatter from '@accounting/utils/other-text';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import {
  getColumns,
  getSearchFields,
  PDF_HEADER,
  PDF_COLUMN_WIDTHS
} from './AssetDetailsReport.config';

const AssetDetailsReport = () => {
  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetDetailsReport;

  const [searchLayout, setSearchLayout] = useState(false);
  // searchValues drives the request (changes on Search only); panelValues is
  // what the filter panel shows, so its auto-selected branches survive.
  const [searchValues, setSearchValues] = useState({});
  const [panelValues, setPanelValues] = useState({});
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

  const { operationalBranchesOnly, activeBranch, isActiveBranchConsolidated } =
    useBranches();
  // The filter form lives inside CommonFilterFields, so there is no live
  // watch/setValue to hand over: the hook reads the branches from the last
  // submitted panel values (the initial all-branches submit, then each Search).
  // Live branch selection (fed by the Branches field's onChangeCustom), so the
  // currency list follows the ticks like Trial Balance: one selected branch
  // whose currency is not a reporting currency adds that currency. Null until
  // the user ticks something - then the last submitted selection applies.
  const [liveBranchIds, setLiveBranchIds] = useState(null);
  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch: (name) =>
      name === 'branchIds'
        ? (liveBranchIds ?? panelValues?.branchIds)
        : panelValues?.[name],
    setValue: () => {}
  });

  // A submit/clear makes the submitted values the truth again.
  useEffect(() => {
    setLiveBranchIds(null);
  }, [panelValues]);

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

  useEffect(() => {
    if (!searchLayout) {
      const initial = defaultCurrency ? { currencyCode: defaultCurrency } : {};
      setPanelValues(initial);
      // Closing the panel only resets its form - it must not change the
      // request. Seed the default currency once, never overwrite a search.
      setSearchValues((prev) =>
        prev?.currencyCode || !defaultCurrency ? prev : { ...prev, ...initial }
      );
    }
  }, [searchLayout, defaultCurrency]);

  // CommonFilterFields fires one automatic submit when it mounts (after it
  // auto-selects all branches). Opening the panel must not call the API, so
  // that first submit is ignored; only the Search button counts.
  // Layout effect on purpose: the panel's own mount effects (child) run before
  // any parent useEffect, so the flag must be set before passive effects start.
  const skipInitialSubmitRef = useRef(false);
  useLayoutEffect(() => {
    skipInitialSubmitRef.current = searchLayout;
  }, [searchLayout]);

  const searchFields = getSearchFields(assetGroupOptions, {
    supplierOptions,
    statusOptions,
    isConsolidated: isActiveBranchConsolidated,
    branchOptions: operationalBranchesOnly,
    currencyOptions,
    onBranchesChange: setLiveBranchIds
  });

  // searchValues stays in the form's own shape (branchIds = option objects) so
  // the filter panel can restore it. The request gets the API shape, like
  // Trial Balance: branch ids as ONE comma-separated value - the selection for
  // a consolidated branch, otherwise the user's own (active) branch - and the
  // currency through toPayloadCurrency (a branch's base currency => omitted,
  // "as booked").
  const requestParams = useMemo(() => {
    const {
      branchIds,
      currencyCode,
      AcquisitionDateFrom,
      AcquisitionDateTo,
      ...rest
    } = searchValues ?? {};
    const branches = isActiveBranchConsolidated
      ? Array.isArray(branchIds)
        ? branchIds.map((b) => b?.value).join(',')
        : ''
      : (activeBranch?.branchId ?? '');
    const currency = currencyCode ? toPayloadCurrency(currencyCode) : null;

    return {
      ...rest,
      ...(AcquisitionDateFrom
        ? { AcquisitionDateFrom: toIsoOrNull(AcquisitionDateFrom) }
        : {}),
      ...(AcquisitionDateTo
        ? { AcquisitionDateTo: toIsoOrNull(AcquisitionDateTo) }
        : {}),
      ...(branches ? { BranchIds: branches } : {}),
      ...(currency ? { CurrencyCode: currency } : {})
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValues, isActiveBranchConsolidated]);

  // Branches / currency are always present - they are not a search.
  const isSearching = useIsSearching({
    ...searchValues,
    branchIds: null,
    currencyCode: null
  });

  const { data, isLoading, refetch } = useGET(
    API.ASSET_DETAILS_REPORT_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    requestParams,
    hasViewPermission
  );

  const columns = useMemo(() => getColumns(page, size), [page, size]);

  const handleSearchFieldsValue = (rawPayload) => {
    // A currency picked for a branch selection that has since changed may no
    // longer be offered (the radio then shows none) - fall back to the default.
    const payload =
      defaultCurrency &&
      rawPayload?.currencyCode &&
      !currencyOptions.some((o) => o?.value === rawPayload.currencyCode)
        ? { ...rawPayload, currencyCode: defaultCurrency }
        : rawPayload;
    setPanelValues(payload);
    if (skipInitialSubmitRef.current) {
      skipInitialSubmitRef.current = false;
      return;
    }

    // Searching with nothing changed leaves the request params identical, so
    // React Query would answer from cache and never call the API. Search must
    // always fetch, so refetch explicitly in that case.
    const isUnchanged =
      stableStringify(payload) === stableStringify(searchValues);

    setSearchValues(payload);
    if (isUnchanged) refetch();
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

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={panelValues}
                refetch={refetch}
              />
            )}

            {hasDownloadPermission && (
              <div className="d-flex justify-content-end align-items-center gap-2 mt-3 me-3">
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

            <div className="card-body">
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetDetailsReport;

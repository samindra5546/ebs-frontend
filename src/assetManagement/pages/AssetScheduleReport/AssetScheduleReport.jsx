// --- third-party packages ---
import pdfMake from 'pdfmake/build/pdfmake.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { stableStringify } from '@assetManagement/Utils/assetCommon';
import useGET from '@assetManagement/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import useBranches from '@accounting/pages/reports/useBranches';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';

// --- local ---
import {
  buildExcelTotalRow,
  buildFooterRows,
  buildPdfContent,
  columns,
  excelDecoration,
  excelGroupHeaders,
  getSearchFields
} from './AssetScheduleReport.config';

const matchesGlobalFilter = (item, search) => {
  if (!search?.trim()) return true;
  const lowerSearch = search.trim().toLowerCase();
  return Object.values(item ?? {}).some((value) => {
    if (value === null || value === undefined || typeof value === 'object')
      return false;
    return value.toString().toLowerCase().includes(lowerSearch);
  });
};

const AssetScheduleReport = () => {
  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.assetScheduleReport;

  const [isFilterOpen, setIsFilterOpen] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(true);
  const [searchValues, setSearchValues] = useState({});
  const [excelLoading, setExcelLoading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  const { data: financialYearRes } = useGET(
    API.FINANCIAL_YEAR_DROPDOWN,
    null,
    hasViewPermission
  );
  const [selectedFiscalYearId, setSelectedFiscalYearId] = useState('');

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

  // CommonFilterFields submits once on mount (after it auto-selects branches).
  // That only fills the form - nothing is fetched until the user searches.
  const isInitialSubmitRef = useRef(true);
  const [hasSearched, setHasSearched] = useState(false);

  const { data: periodRes } = useGET(
    `${ACCOUNTING_API.GetByFinancialYearId}/${selectedFiscalYearId}`,
    null,
    hasViewPermission && Boolean(selectedFiscalYearId)
  );

  const searchFields = getSearchFields({
    financialYearOptions: financialYearRes?.data ?? [],
    periodOptions: selectedFiscalYearId ? (periodRes?.data ?? []) : [],
    hasFiscalYear: Boolean(selectedFiscalYearId),
    onFiscalYearChange: (option) => setSelectedFiscalYearId(option?.id ?? ''),
    isConsolidated: isActiveBranchConsolidated,
    branchOptions: operationalBranchesOnly,
    currencyOptions,
    onBranchesChange: setLiveBranchIds
  });

  // Only a real Search fills this - the form's auto-submit does not.
  const [queryParams, setQueryParams] = useState({});

  const { data, isLoading, refetch } = useGET(
    API.ASSET_SCHEDULE_REPORT,
    queryParams,
    hasViewPermission && hasSearched && Boolean(queryParams?.FiscalYearId)
  );

  const report = data?.data;
  const footerRows = useMemo(
    () => buildFooterRows(report?.total),
    [report?.total]
  );

  const title = report?.fiscalYearName
    ? [LIST, report.fiscalYearName, report?.periodName]
        .filter(Boolean)
        .join(' - ')
    : LIST;

  const getExportRows = () =>
    (report?.rows ?? []).filter((row) =>
      matchesGlobalFilter(row, globalFilter)
    );

  const exportTotal = () => (globalFilter?.trim() ? null : report?.total);

  const printPdf = () => {
    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        sideMargin: 20,
        content: [
          { text: title, style: 'header', alignment: 'center' },
          buildPdfContent(getExportRows(), exportTotal())
        ]
      },
      LIST
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(LIST)}.pdf`);
  };

  const handleExportExcel = () => {
    const total = exportTotal();
    exportStyledXL({
      treeData: getExportRows(),
      filename: getFormattedFileName(LIST),
      decorationStyle: excelDecoration,
      extraRow: total ? [buildExcelTotalRow(total)] : [],
      topHeaders: [
        [
          {
            title,
            colspan: excelDecoration.length,
            align: 'center',
            fontSize: 12,
            bold: true
          }
        ],
        excelGroupHeaders.map((group) => ({
          ...group,
          align: 'center',
          bold: true
        }))
      ],
      setIsLoading: setExcelLoading
    });
  };

  // A currency picked for a branch selection that has since changed may no
  // longer be offered (the radio then shows none) - fall back to the default.
  const isOfferedCurrency = (code) =>
    Boolean(code) && currencyOptions.some((o) => o?.value === code);

  const handleSearchFieldsValue = (payload) => {
    const isInitialSubmit = isInitialSubmitRef.current;
    isInitialSubmitRef.current = false;

    const values = {
      ...payload,
      ...(defaultCurrency && !isOfferedCurrency(payload?.currencyCode)
        ? { currencyCode: defaultCurrency }
        : {})
    };

    setSelectedFiscalYearId(values?.FiscalYearId ?? '');
    setSearchValues(values);
    if (isInitialSubmit) return;

    // Searching with nothing changed leaves the params identical, so React
    // Query would answer from cache and never call the API. Search must always
    // fetch, so refetch explicitly in that case.
    const next = toApiParams(values);
    if (hasSearched && stableStringify(next) === stableStringify(queryParams))
      refetch();
    setQueryParams(next);
    setHasSearched(true);
    setIsFilterOpen(false);
    setIsPreviewOpen(true);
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
              {!hasViewPermission && <UnauthorizedError />}
              {hasViewPermission && !queryParams?.FiscalYearId && (
                <div className="text-center fs-5 fw-semibold py-4">
                  Select a Fiscal Year to see the report.
                </div>
              )}
              {hasViewPermission &&
                hasDownloadPermission &&
                queryParams?.FiscalYearId && (
                  <div className="d-flex justify-content-end align-items-center gap-2 mb-3">
                    <CommonTooltip text={'PDF'}>
                      <button
                        type="button"
                        onClick={printPdf}
                        className="btn btn-success shadow sharp me-1"
                        disabled={isLoading || !report?.rows?.length}>
                        <BsFiletypePdf className="fs-3" />
                      </button>
                    </CommonTooltip>
                    <CommonTooltip text={'Excel'}>
                      <button
                        type="button"
                        onClick={handleExportExcel}
                        className="btn btn-info shadow sharp me-1"
                        disabled={
                          isLoading || excelLoading || !report?.rows?.length
                        }>
                        <SiMicrosoftexcel className="fs-3" />
                      </button>
                    </CommonTooltip>
                  </div>
                )}
              {hasViewPermission && report?.fiscalYearName && (
                <h4 className="text-center fw-bold mb-3">{title}</h4>
              )}
              {hasViewPermission && queryParams?.FiscalYearId && (
                <DataTable
                  isLoading={isLoading}
                  columns={columns}
                  data={report?.rows ?? []}
                  footerRows={footerRows}
                  onFilteredDataChange={handleFilteredDataChange}
                  canPaginate={false}
                  showColFilter={false}
                  isHeaderSticky={true}
                />
              )}
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

export default AssetScheduleReport;

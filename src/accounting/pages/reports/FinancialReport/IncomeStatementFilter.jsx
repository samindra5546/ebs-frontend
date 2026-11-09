// --- third-party packages ---
import React, { useEffect } from 'react';

// --- @accounting module ---
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import { HALF_SECTION } from '../FilterComponents/reportFilterLayout';
import useBranches from '../useBranches';
import FinancialFilterForm from './FinancialFilterForm';
import {
  buildDimensionSection,
  buildScopeParams,
  checkboxField,
  CURRENCY_FIELD,
  DEFAULT_VIEW_TYPE,
  isDetailsView,
  REPORT_VIEW,
  REPORT_VIEW_FIELD,
  STATEMENT,
  VIEW_TYPE_FIELD
} from './financialReportConfig';
import useFinancialReportForm from './useFinancialReportForm';
import { ISvalidationSchema } from './Validation';

const DEFAULT_VALUES = {
  currentFromDate: '',
  currentToDate: '',
  previousFromDate: '',
  previousToDate: '',
  isIgnoreZero: true,
  isIgnoreClosingYear: false,
  isWithUnposted: false,
  reportView: REPORT_VIEW.SUMMARY,
  viewType: DEFAULT_VIEW_TYPE
};

/**
 * The Income Statement request. The Comparative Year pair, With Unposted
 * Entries and ViewType each belong to one report view only, and are left OUT
 * of the other rather than sent empty.
 */
const buildIncomeStatementParams = (data, branchCurrencyCode) => {
  const isDetails = isDetailsView(data?.reportView);

  return {
    currentToDate: formatDate(data?.currentToDate) ?? '',
    currentFromDate: formatDate(data?.currentFromDate) ?? '',
    ...(!isDetails && {
      previousToDate: formatDate(data?.previousToDate) ?? '',
      previousFromDate: formatDate(data?.previousFromDate) ?? ''
    }),
    // Picks the summary or month-wise endpoint in FinancialReportPreview.
    reportView: data?.reportView ?? REPORT_VIEW.SUMMARY,
    ...(isDetails && { ViewType: data?.viewType || null }),
    isIgnoreClosingYear: data?.isIgnoreClosingYear,
    isIgnoreZero: data?.isIgnoreZero,
    ...(!isDetails && { isWithUnposted: !!data?.isWithUnposted }),
    ...buildScopeParams(data, branchCurrencyCode),
    reportType: STATEMENT.INCOME_STATEMENT
  };
};

const dateField = (name, label, flags = {}) => ({
  label,
  name,
  type: 'datePicker',
  placeholder: 'Select Date',
  ...flags
});

/**
 * `filtering` / `restoredDimensions`: the request saved when the user drilled
 * into GL Summary and its parsed dimension items, to refill the form on the
 * way back (FinancialReport passes them to this tab only, and only until the
 * user switches tabs).
 */
const IncomeStatementFilter = ({
  onSubmit,
  filtering = null,
  restoredDimensions = null,
  dimensionFields = [],
  dimensionLoading = false
}) => {
  const { operationalBranchesOnly } = useBranches();

  const filter = useFinancialReportForm({
    schema: ISvalidationSchema,
    defaultValues: DEFAULT_VALUES,
    dimensionFields,
    restoredDimensions
  });
  const { setValue, watch } = filter.form;

  const isDetails = isDetailsView(watch('reportView'));

  // The drill-down exists on the summary report only, so the saved request is
  // always a summary one.
  useEffect(() => {
    if (!filtering) return;
    setValue('currentFromDate', filtering.currentFromDate || '');
    setValue('currentToDate', filtering.currentToDate || '');
    setValue('previousFromDate', filtering.previousFromDate || '');
    setValue('previousToDate', filtering.previousToDate || '');
    setValue('isIgnoreClosingYear', !!filtering.isIgnoreClosingYear);
    setValue('isIgnoreZero', !!filtering.isIgnoreZero);
    setValue('isWithUnposted', !!filtering.isWithUnposted);
    // The branch's own currency goes out as null and is stripped from the
    // saved request, so only a converted currency arrives - the default
    // already covers the rest.
    if (filtering.currencyCode)
      setValue('currencyCode', filtering.currencyCode);
  }, [filtering]);

  // Details has no comparative column, so drop dates already picked there -
  // left behind, the schema would still range-check them against inputs the
  // user can no longer see. On the radio's own callback rather than an
  // effect, so it fires on user interaction only.
  const handleReportViewChange = (value) => {
    if (!isDetailsView(value)) return;
    setValue('previousFromDate', '');
    setValue('previousToDate', '');
  };

  const sections = [
    {
      name: 'reportOptions',
      title: 'Report Options',
      ...HALF_SECTION,
      options: [
        REPORT_VIEW_FIELD,
        VIEW_TYPE_FIELD,
        checkboxField('isIgnoreZero', 'Ignore Zero Balance', {
          startsRow: true
        }),
        checkboxField('isIgnoreClosingYear', 'Ignore Year Closing'),
        checkboxField('isWithUnposted', 'With Unposted Entries', {
          summaryOnly: true
        })
      ]
    },
    {
      name: 'period',
      title: 'Period & Currency',
      ...HALF_SECTION,
      options: [
        dateField('currentFromDate', 'Current Year From', { isRequired: true }),
        dateField('currentToDate', 'Current Year To', { isRequired: true }),
        dateField('previousFromDate', 'Comparative Year From', {
          summaryOnly: true
        }),
        dateField('previousToDate', 'Comparative Year To', {
          summaryOnly: true
        }),
        CURRENCY_FIELD
      ]
    },
    buildDimensionSection({
      dimensionFields,
      branchOptions: operationalBranchesOnly,
      isConsolidated: filter.isActiveBranchConsolidated
    })
  ];

  const handleSubmit = (data) =>
    onSubmit(
      buildIncomeStatementParams(data, filter.activeBranch?.currencyCode)
    );

  return (
    <FinancialFilterForm
      filter={filter}
      sections={sections}
      isDetails={isDetails}
      onReportViewChange={handleReportViewChange}
      onSubmit={handleSubmit}
      dimensionFields={dimensionFields}
      dimensionLoading={dimensionLoading}
    />
  );
};

export default IncomeStatementFilter;

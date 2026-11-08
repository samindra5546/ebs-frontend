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
import { BSvalidationSchema } from './Validation';

const DEFAULT_VALUES = {
  currentToDate: '',
  previousToDate: '',
  isIgnoreZero: true,
  isWithUnposted: false,
  reportView: REPORT_VIEW.SUMMARY,
  viewType: DEFAULT_VIEW_TYPE
};

/**
 * The Balance Sheet request. Comparative Year, With Unposted Entries and
 * ViewType each belong to one report view only, and are left OUT of the other
 * rather than sent empty. There is no Ignore Year Closing on the Balance Sheet.
 */
const buildBalanceSheetParams = (data, branchCurrencyCode) => {
  const isDetails = isDetailsView(data?.reportView);

  return {
    currentToDate: formatDate(data?.currentToDate) ?? '',
    ...(!isDetails && {
      previousToDate: formatDate(data?.previousToDate) ?? ''
    }),
    isIgnoreZero: data?.isIgnoreZero,
    ...(!isDetails && { isWithUnposted: !!data?.isWithUnposted }),
    // Picks the summary or month-wise endpoint in FinancialReportPreview.
    reportView: data?.reportView ?? REPORT_VIEW.SUMMARY,
    ...(isDetails && { ViewType: data?.viewType || null }),
    ...buildScopeParams(data, branchCurrencyCode),
    reportType: STATEMENT.BALANCE_SHEET
  };
};

/**
 * `filtering` / `restoredDimensions`: the request saved when the user drilled
 * into GL Summary and its parsed dimension items, to refill the form on the
 * way back (FinancialReport passes them to this tab only, and only until the
 * user switches tabs).
 */
const BalanceSheetFilter = ({
  onSubmit,
  filtering = null,
  restoredDimensions = null,
  dimensionFields = [],
  dimensionLoading = false
}) => {
  const { operationalBranchesOnly } = useBranches();

  const filter = useFinancialReportForm({
    schema: BSvalidationSchema,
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
    setValue('currentToDate', filtering.currentToDate || '');
    setValue('previousToDate', filtering.previousToDate || '');
    setValue('isIgnoreZero', !!filtering.isIgnoreZero);
    setValue('isWithUnposted', !!filtering.isWithUnposted);
    // The branch's own currency goes out as null and is stripped from the
    // saved request, so only a converted currency arrives - the default
    // already covers the rest.
    if (filtering.currencyCode)
      setValue('currencyCode', filtering.currencyCode);
  }, [filtering]);

  // Details hides Comparative Year, so drop a date already picked there - left
  // behind, the schema's "comparative before current" rule would still check
  // it and could fail submit on a field the user can no longer see. On the
  // radio's own callback rather than an effect, so it fires on user
  // interaction only.
  const handleReportViewChange = (value) => {
    if (isDetailsView(value)) setValue('previousToDate', '');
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
        checkboxField('isWithUnposted', 'With Unposted Entries', {
          summaryOnly: true
        })
      ]
    },
    {
      name: 'asOnDate',
      title: 'As On Date & Currency',
      ...HALF_SECTION,
      options: [
        {
          label: 'Current Year',
          name: 'currentToDate',
          type: 'datePicker',
          isRequired: true
        },
        {
          label: 'Comparative Year',
          name: 'previousToDate',
          type: 'datePicker',
          summaryOnly: true
        },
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
    onSubmit(buildBalanceSheetParams(data, filter.activeBranch?.currencyCode));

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

export default BalanceSheetFilter;

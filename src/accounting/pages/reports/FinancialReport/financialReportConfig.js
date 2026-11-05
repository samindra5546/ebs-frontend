// --- @accounting module ---
import { dimensionResolver } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import { toReportPayloadCurrency } from '@accounting/hooks/useDynamicCurrencyOptions';

// --- local ---
import {
  DIMENSION_FIELD_COL,
  FULL_SECTION
} from '../FilterComponents/reportFilterLayout';

/**
 * Shared by the Balance Sheet and Income Statement filters (2026-11-05 split
 * of the old single CreateFinancialReport.jsx). Each statement keeps its own
 * form, fields and request; only what is genuinely common lives here.
 */

// The `reportType` each statement stamps on its request; FinancialReportPreview
// picks the Balance Sheet or Income Statement endpoints from it. Also the
// page's tab keys.
export const STATEMENT = { BALANCE_SHEET: 'BS', INCOME_STATEMENT: 'IS' };

// Both statements run either the summary or the month-wise details report.
// Deliberately NOT called `reportType` - that name already means BS-vs-IS.
export const REPORT_VIEW = { SUMMARY: 'summary', DETAILS: 'details' };

export const REPORT_VIEW_OPTIONS = [
  { label: 'Summary Report', value: REPORT_VIEW.SUMMARY },
  { label: 'Details Report', value: REPORT_VIEW.DETAILS }
];

// Sent as the `ViewType` query param, so the values are the literal strings
// the month-wise endpoints expect.
export const VIEW_TYPE_OPTIONS = [
  { id: 'Monthly', name: 'Monthly' },
  { id: 'Actual', name: 'Actual' }
];

// Pre-selected rather than left empty: View Type is required on the details
// report, and Monthly is the default the endpoint's own sample uses.
export const DEFAULT_VIEW_TYPE = 'Monthly';

export const isDetailsView = (reportView) => reportView === REPORT_VIEW.DETAILS;

/**
 * The branch, currency and dimension part of either statement's request.
 * `branchCurrencyCode` is the active branch's own currency: choosing it sends
 * `currencyCode: null` ("as booked") - see toReportPayloadCurrency.
 */
export const buildScopeParams = (data, branchCurrencyCode) => {
  const dimensionData = dimensionResolver(data)?.[0];

  return {
    dimensionItem: Object.keys(dimensionData ?? {}).length
      ? JSON.stringify({ ...dimensionData })
      : null,
    currencyCode: toReportPayloadCurrency(
      data?.currencyCode,
      branchCurrencyCode
    ),
    branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
  };
};

/* ── Fields both statements show (see FinancialFilterForm for the flags) ── */

export const REPORT_VIEW_FIELD = {
  type: 'radioGroup',
  name: 'reportView',
  label: 'Report Type',
  options: REPORT_VIEW_OPTIONS
};

// Drives the `ViewType` query param of the month-wise details endpoints.
export const VIEW_TYPE_FIELD = {
  type: 'searchableDropdown',
  name: 'viewType',
  label: 'View Type',
  options: VIEW_TYPE_OPTIONS,
  placeholder: 'Select View Type',
  isRequired: true,
  isClearable: true,
  detailsOnly: true
};

// Checkboxes size to their text and share one row; the right padding keeps
// one label from running into the next box.
const CHECKBOX_COL = { xs: 'auto', className: 'pe-3' };

export const checkboxField = (name, text, flags = {}) => ({
  type: 'checkbox',
  name,
  text,
  col: CHECKBOX_COL,
  ...flags
});

export const CURRENCY_FIELD = {
  type: 'radioGroup',
  name: 'currencyCode',
  label: 'Currency',
  isRequired: true,
  col: { xs: 12 }
};

// Branches (consolidated branch only) lead the company dimensions, six across
// on wide screens like the other report filters.
export const buildDimensionSection = ({
  dimensionFields = [],
  branchOptions = [],
  isConsolidated = false
}) => ({
  name: 'dimensions',
  title: isConsolidated ? 'Branch & Dimensions' : 'Dimensions',
  ...FULL_SECTION,
  fieldCol: DIMENSION_FIELD_COL,
  containsDimensions: true,
  options: [
    {
      type: 'searchableMultiselectDropdown',
      name: 'branchIds',
      label: 'Branches',
      options: branchOptions,
      isRequired: true
    },
    ...dimensionFields
  ]
});

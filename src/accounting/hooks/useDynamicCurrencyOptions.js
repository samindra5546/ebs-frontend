// --- third-party packages ---
import { useEffect, useMemo } from 'react';

// --- @accounting module ---
import useBranches from '@accounting/pages/reports/useBranches';
import { isConsolidatedBranch } from '@accounting/utils/constants';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

// Radio values are lowercase, labels uppercase. Not cosmetic: the report APIs
// expect `currencyCode: 'bdt'`, and every filter's defaultValues already builds
// its initial value as activeBranch.currencyCode.toLowerCase() - so the option
// values have to match that casing or nothing is ever pre-selected.
const toOption = (code) => ({
  value: code.toLowerCase(),
  label: code.toUpperCase()
});

// reportingCurrencies can legitimately arrive as null, [] or {} - a plain object
// would throw on .map, so normalise before touching it.
const asArray = (value) => (Array.isArray(value) ? value : []);

/**
 * The company's reporting currencies as radio options, in the order company
 * setup returned them. De-duplicated defensively: the setup screen pins the base
 * currency into the list, so a repeat is possible if that ever double-adds.
 */
const buildReportingOptions = (reportingCurrencies) => {
  const seen = new Set();

  return asArray(reportingCurrencies).reduce((options, currency) => {
    const code = currency?.code?.trim();
    if (!code || seen.has(code.toLowerCase())) return options;

    seen.add(code.toLowerCase());
    options.push(toOption(code));
    return options;
  }, []);
};

/**
 * Appends a branch's currency only when the reporting list doesn't already carry
 * it - this is the de-duplication the reports need: a BDT branch under reporting
 * currencies [BDT, GBP, USD] must show BDT once, not twice, while an INR branch
 * gets INR added on the end.
 */
const withBranchCurrency = (options, branchCurrency) => {
  const code = branchCurrency?.trim();
  if (!code) return options;

  const value = code.toLowerCase();
  return options.some((option) => option.value === value)
    ? options
    : [...options, toOption(code)];
};

/**
 * Converts a selected currency into what a REPORT REQUEST should carry.
 *
 * The branch's own base currency means "no conversion - report as booked", which
 * the backend expects as `null` rather than a code. Any other currency is a real
 * conversion target and travels as its code.
 *
 * Keyed on the VALUE, not on whether the user touched the radio: selecting BDT
 * explicitly on a BDT branch means the same thing as leaving it defaulted, so
 * both send null.
 *
 * Deliberately NOT applied to the radio option values themselves - the group
 * still needs a real string per option to render a selection and to satisfy the
 * `currencyCode` required rule. This is a payload-boundary conversion only.
 *
 * Exported standalone so non-form callers (report previews, export builders) can
 * apply the same rule without a useForm instance.
 */
const isConsolidatedActiveBranch = () =>
  isConsolidatedBranch(getActiveBranch());

export const toReportPayloadCurrency = (
  code,
  branchBaseCurrency,
  isConsolidated = isConsolidatedActiveBranch()
) => {
  if (!code) return null;

  if (isConsolidated) return code;

  return code.toLowerCase() === branchBaseCurrency?.toLowerCase() ? null : code;
};

export const resolveDisplayCurrency = (payloadCurrencyCode, branchBaseCurrency) =>
  (payloadCurrencyCode || branchBaseCurrency || '').toUpperCase();

export const withCurrencyInTitle = (title, currencyCode) =>
  currencyCode ? `${title} (${currencyCode})` : title;

export const withCurrencyInFileName = (title, currencyCode) =>
  currencyCode ? `${title} In ${currencyCode}` : title;

/**
 * Currency radio options for every report filter, derived from the company's
 * reporting currencies rather than a hardcoded BDT/USD pair.
 *
 * Shared by all six report filters (transaction, ledger summary, general ledger,
 * trial balance, financial, payment/receipt) - they each render the result into a
 * `radioGroup` field named `currencyCode`, so adding or removing a reporting
 * currency in company setup updates all of them with no per-filter change.
 *
 * @param {Object} params
 * @param {Function} params.watch      - watch() from a useForm instance
 * @param {Function} params.setValue   - setValue() from the same useForm instance
 * @param {string}   [params.branchField='branchIds']
 * @param {string}   [params.currencyField='currencyCode']
 * @returns {{
 *   currencyOptions: Array<{value: string, label: string}>,
 *   branchBaseCurrency: string|undefined,
 *   toPayloadCurrency: (code: string) => string|null
 * }}
 */
export default function useDynamicCurrencyOptions({
  watch,
  setValue,
  branchField = 'branchIds',
  currencyField = 'currencyCode',
  alwaysSendCurrencyWhenConsolidated = true
}) {
  const { isActiveBranchConsolidated, activeBranch } = useBranches();
  const { companyInfo } = useUserContext();

  const watchedBranches = watch(branchField);

  const reportingOptions = useMemo(
    () => buildReportingOptions(companyInfo?.reportingCurrencies),
    [companyInfo?.reportingCurrencies]
  );

  // Consolidated branch: the reporting list, plus the SELECTED branches' currency
  // only when they all share one. A mixed selection has no single branch currency
  // to report in, so nothing is appended.
  const consolidatedOptions = useMemo(() => {
    if (!isActiveBranchConsolidated) return null;

    const uniqueCurrencies = [
      ...new Set(
        asArray(watchedBranches)
          .map((branch) => branch?.branchCurrency?.toLowerCase())
          .filter(Boolean)
      )
    ];

    return uniqueCurrencies.length === 1
      ? withBranchCurrency(reportingOptions, uniqueCurrencies[0])
      : reportingOptions;
  }, [watchedBranches, isActiveBranchConsolidated, reportingOptions]);

  // Operational branch: the reporting list plus its own currency when missing.
  const nonConsolidatedOptions = useMemo(
    () => withBranchCurrency(reportingOptions, activeBranch?.currencyCode),
    [reportingOptions, activeBranch?.currencyCode]
  );

  const currencyOptions = useMemo(() => {
    const options = isActiveBranchConsolidated
      ? consolidatedOptions
      : nonConsolidatedOptions;

    // Never hand back an empty radio group. `companyInfo` is fetched
    // asynchronously while Currency is a required field on every one of these
    // filters, so for the first render or two there are no reporting currencies
    // yet. The active branch's own currency comes from localStorage
    // synchronously, which makes it the safe floor until the list arrives - and
    // it is the value the filters pre-select anyway, so nothing has to reset once
    // the rest appear.
    return options?.length
      ? options
      : withBranchCurrency([], activeBranch?.currencyCode);
  }, [
    isActiveBranchConsolidated,
    consolidatedOptions,
    nonConsolidatedOptions,
    activeBranch?.currencyCode
  ]);

  // Only the consolidated list can SHRINK (when the branch selection changes from
  // one shared currency to a mixed set), so only it can strand an already-chosen
  // value. The operational list only ever grows as reporting currencies load, so
  // a valid selection there stays valid.
  useEffect(() => {
    if (!isActiveBranchConsolidated || !consolidatedOptions?.length) return;

    const validValues = new Set(consolidatedOptions.map((o) => o?.value));
    const currentCurrency = watch(currencyField);

    if (currentCurrency && !validValues.has(currentCurrency)) {
      setValue(currencyField, consolidatedOptions[0]?.value);
    }
  }, [consolidatedOptions]);

  const branchBaseCurrency = activeBranch?.currencyCode;

  // Bound to this branch's base currency - see toReportPayloadCurrency.
  const toPayloadCurrency = (code) =>
    toReportPayloadCurrency(
      code,
      branchBaseCurrency,
      alwaysSendCurrencyWhenConsolidated && isActiveBranchConsolidated
    );

  return { currencyOptions, branchBaseCurrency, toPayloadCurrency };
}

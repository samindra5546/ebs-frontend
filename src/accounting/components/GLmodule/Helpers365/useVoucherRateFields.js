import { useEffect, useMemo, useRef } from 'react';
import { API } from '@/accounting/api/endpoints';
import useGET from '@/accounting/hooks/use-get.hook';
import formatDate from '@/accounting/utils/formatDate';
import { dateFormatter } from '@/accounting/utilities/acc_dateFormatter';
import {
  DEFAULT_RATE_TYPE_ID,
  RATES_FIELD,
  RATE_TYPE_CODE,
  buildRateCurrencies,
  buildReportingCurrencyList,
  isBranchCurrency,
  resolveBranchCurrencyRate,
  resolveCurrencyRate,
  isSameRateTypeId,
  resolveRateTypeCode,
  toRateTypeCode
} from './rateInformation';

// Stable empty array - returned as `rateCurrencies` on a single-currency
// company. A fresh [] each render would re-fire every effect that depends on it.
const NO_RATE_FIELDS = [];

/**
 * Owns a single voucher's currency rates - shared by BOTH entry forms.
 *
 * Single voucher calls it once (namePrefix ''); batch voucher calls it once per
 * accordion item (namePrefix `moduleWiseTransactions.<i>.`), so each voucher
 * keeps its own rate type and rates keyed off its own transaction date.
 *
 * What it derives, all from company setup rather than a hardcoded pair:
 *   - whether Rate Type is a real choice at all (companyInfo.hasIATARate)
 *   - which reporting currencies get a rate input (every one except USD, whose
 *     own rate is the fixed identity 1 - rates are all quoted per dollar)
 *   - each of those rates, auto-filled from GetConversionRate's Bank or IATA
 *     column depending on the selected Rate Type
 *
 * Values land in one `rates` object keyed by currency id - see RATES_FIELD in
 * rateInformation.js for why it is an object and not flat sibling fields.
 */
export default function useVoucherRateFields({
  watch,
  setValue,
  namePrefix = '',
  transDate,
  activeBranch,
  companyInfo,
  // Edit mode only (single voucher): the master's own saved rates. While the
  // voucher still carries the date it was booked on, these win over today's
  // rates so re-saving can't silently re-book it.
  savedRateInformation = null,
  savedTransDate = null
}) {
  const fieldName = (name) => `${namePrefix}${name}`;
  const rateDate = formatDate(transDate);

  const { data: { data: conversionRates = [] } = {} } = useGET(
    `${API.GetConversionRate}?ConversionDate=${rateDate}&CurrencyId=${activeBranch?.currencyId}`,
    null,
    !!rateDate && !!activeBranch?.currencyId,
    true
  );

  // Unconditional: the Bank option's id is needed even when the dropdown is
  // hidden (hasIATARate false), to pin rateType to a real backend id rather
  // than the DEFAULT_RATE_TYPE_ID floor. React Query dedupes this across every
  // voucher in a batch, so it is one request regardless of voucher count.
  const { data: { data: rateTypeOptions = [] } = {} } = useGET(
    API.GetDropdownForRateTypes
  );

  const hasIATARate = !!companyInfo?.hasIATARate;
  const isRateLoaded = conversionRates?.length > 0;

  // A single-currency company's branch doesn't TRANSACT in other currencies, it
  // only reports in them - so it gets no rate UI at all (no Rate Type, no
  // inputs). The rates are still resolved and still submitted; the operator
  // simply never sees or edits them.
  const isMultiCurrency = !!companyInfo?.isMultiCurrency;

  const reportingCurrencies = companyInfo?.reportingCurrencies;

  /**
   * Every currency that needs a RATE - reporting list minus USD, branch's own
   * included. See buildRateCurrencies. This is the list the payload is built
   * from, whether or not any of it is on screen.
   */
  const allRateCurrencies = useMemo(
    () => buildRateCurrencies(reportingCurrencies, activeBranch),
    [reportingCurrencies, activeBranch?.currencyId, activeBranch?.currencyCode]
  );

  /**
   * The subset that gets an INPUT - the same list, or nothing at all on a
   * single-currency company. Returned to the callers, so neither entry form
   * needs its own isMultiCurrency check.
   */
  const rateCurrencies = isMultiCurrency ? allRateCurrencies : NO_RATE_FIELDS;

  const rateTypeId = watch(fieldName('rateType'));
  const isRateModified = !!watch(fieldName('isRateModified'));

  const bankRateTypeId = useMemo(
    () =>
      rateTypeOptions.find(
        (option) => toRateTypeCode(option) === RATE_TYPE_CODE.BANK
      )?.id ?? DEFAULT_RATE_TYPE_ID,
    [rateTypeOptions]
  );

  const rateTypeCode = useMemo(
    () => resolveRateTypeCode(rateTypeOptions, rateTypeId),
    [rateTypeOptions, rateTypeId]
  );

  /**
   * Pin rateType to Bank when the company has no IATA rates (the dropdown is
   * not rendered, so the user can never fix it), and also when the stored id
   * matches no option - vouchers default to DEFAULT_RATE_TYPE_ID before the
   * dropdown resolves, which may not be the real Bank id.
   */
  useEffect(() => {
    if (!rateTypeOptions?.length) return;

    // Loose comparison - a saved voucher's rateType arrives as a string. See
    // isSameRateTypeId.
    const isValidSelection = rateTypeOptions.some((option) =>
      isSameRateTypeId(option?.id, rateTypeId)
    );

    if (hasIATARate && isValidSelection) return;
    if (isSameRateTypeId(rateTypeId, bankRateTypeId)) return;

    setValue(fieldName('rateType'), bankRateTypeId);
  }, [rateTypeOptions, hasIATARate, rateTypeId, bankRateTypeId]);

  /** Every currency's rate for a given rate type, ready for setValue. */
  const buildRateValues = (code) =>
    allRateCurrencies.reduce((values, currency) => {
      // The branch's own row goes through resolveBranchCurrencyRate rather than
      // a plain per-currency lookup - only it handles the "one unmatched row
      // must be the branch's" case that GetConversionRate can produce.
      const rate = isBranchCurrency(currency, activeBranch)
        ? resolveBranchCurrencyRate(conversionRates, activeBranch, code)
        : resolveCurrencyRate(conversionRates, currency, code);

      if (rate > 0) {
        values[currency.id] = rate;
        return values;
      }

      // Nothing usable resolved. With the inputs on screen, keep the key: ''
      // keeps the input controlled and lets validation flag it, and the user
      // can type a rate. With the inputs HIDDEN there is no way to fix it, so
      // writing the key would deadlock submission behind a required-error on a
      // field nobody can see - omit it and let buildRatePayload fall back.
      if (isMultiCurrency) values[currency.id] = rate ?? '';
      return values;
    }, {});

  // Saved rates only apply while the voucher still carries the date it was
  // booked on. Move the date and it becomes a different day's rates, so the
  // live ones take over - matching what the old useCurrencyRates.js did by
  // skipping its reset only when the date was unchanged.
  const savedDate = savedRateInformation ? formatDate(savedTransDate) : null;
  const usesSavedRates = !!savedRateInformation && savedDate === rateDate;

  const seededDateRef = useRef(null);
  const previousDateRef = useRef(rateDate);

  // RHF's `values` option re-runs a full reset whenever the edit payload
  // changes, which drops everything setValue wrote - including `rates`, since
  // the master carries its rates under `rateInformation` and not under this
  // field. So "is `rates` currently empty" is a second trigger for both effects
  // below, on top of their own dependencies.
  const currentRates = watch(fieldName(RATES_FIELD));
  const hasRates = Object.keys(currentRates ?? {}).length > 0;

  /** Edit mode: seed from the master's own rates, once per date. */
  useEffect(() => {
    if (!usesSavedRates) return;
    if (seededDateRef.current === savedDate && hasRates) return;

    const list = buildReportingCurrencyList(reportingCurrencies);

    // rateInformation.currencyRates carries { code, rate } only - no id - so
    // the id has to be recovered from the reporting list by code.
    const values = (savedRateInformation?.currencyRates ?? []).reduce(
      (acc, saved) => {
        const match = list.find(
          (currency) =>
            currency?.code?.toLowerCase() === saved?.code?.toLowerCase()
        );
        if (match?.id) acc[match.id] = saved?.rate ?? '';
        return acc;
      },
      {}
    );

    // The master stores the branch's own rate under its own key, not in
    // currencyRates - fold it back in so its input is populated too.
    const branchId = allRateCurrencies.find((currency) =>
      isBranchCurrency(currency, activeBranch)
    )?.id;

    if (branchId && savedRateInformation?.usdToBranchCurrencyRate) {
      values[branchId] = savedRateInformation.usdToBranchCurrencyRate;
    }

    seededDateRef.current = savedDate;
    setValue(fieldName(RATES_FIELD), values);
    setValue(fieldName('isRateModified'), false);
  }, [
    usesSavedRates,
    savedDate,
    reportingCurrencies,
    allRateCurrencies,
    hasRates
  ]);

  /**
   * Changing the voucher date invalidates whatever was on screen - clear the
   * modified flag so the auto-fill below is allowed to refill from the new
   * date's rates. Skips the very first run so a freshly hydrated edit form
   * isn't treated as a date change.
   */
  useEffect(() => {
    if (previousDateRef.current === rateDate) return;
    previousDateRef.current = rateDate;
    setValue(fieldName('isRateModified'), false);
  }, [rateDate]);

  /**
   * Auto-fill from the live rates. Held back while the user has edited a rate
   * by hand (isRateModified) and while a saved edit-mode voucher's own rates
   * apply, so neither gets overwritten by a refetch.
   */
  useEffect(() => {
    // A hand-edited rate is preserved - unless `rates` was wiped by a form
    // reset, in which case there is nothing left to preserve.
    if (usesSavedRates || (isRateModified && hasRates) || !isRateLoaded) return;
    setValue(fieldName(RATES_FIELD), buildRateValues(rateTypeCode));
  }, [
    conversionRates,
    rateTypeCode,
    allRateCurrencies,
    isRateLoaded,
    isRateModified,
    usesSavedRates,
    hasRates
  ]);

  /**
   * Rate Type change - refills every rate from the newly selected column.
   * Clears isRateModified first: the values now all come from the source
   * again, so leaving the flag set would mis-report them as hand-edited.
   *
   * Wired as the dropdown's onChangeHandler, which fires AFTER the controller
   * has stored the option's id, so rateType itself is not set here.
   */
  const handleRateTypeChange = (option) => {
    setValue(fieldName('isRateModified'), false);
    if (!isRateLoaded) return;

    setValue(
      fieldName(RATES_FIELD),
      buildRateValues(option ? toRateTypeCode(option) : RATE_TYPE_CODE.BANK)
    );
  };

  /** Any hand-edit of a rate input - flags the voucher for the audit icon. */
  const handleRateEdited = () => setValue(fieldName('isRateModified'), true);

  /** Back to the live rates, discarding hand edits. */
  const resetRateFields = () => {
    setValue(fieldName('isRateModified'), false);
    setValue(fieldName(RATES_FIELD), buildRateValues(rateTypeCode));
  };

  /**
   * "Available rate from <date>" under a currency whose row is a carried-over
   * rate rather than one published for the selected date.
   */
  const getHelpingText = (currency) => {
    if (!isRateLoaded) return null;

    const row =
      conversionRates.find(
        (rate) => rate?.currencyId && rate.currencyId === currency?.id
      ) ??
      conversionRates.find(
        (rate) =>
          rate?.currencyCode?.toLowerCase() === currency?.code?.toLowerCase()
      );

    return row?.isFallbackRate
      ? `Available rate from ${dateFormatter(row?.conversionDate)}`
      : null;
  };

  return {
    conversionRates,
    isRateLoaded,
    rateTypeOptions,
    // Rate Type is only a choice when the company actually maintains IATA
    // rates AND transacts in more than one currency; otherwise the Bank column
    // is the only one with distinct values, or there is no rate UI at all.
    showRateType: hasIATARate && isMultiCurrency,
    rateTypeCode,
    rateCurrencies,
    handleRateTypeChange,
    handleRateEdited,
    resetRateFields,
    getHelpingText
  };
}

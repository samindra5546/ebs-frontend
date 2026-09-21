/**
 * Shared, pure helpers for the voucher payload's rate keys
 * (`usdToBranchCurrencyRate` + `exchangeRateInfo`) and for the dynamic
 * per-currency rate fields both entry forms render.
 *
 * The legacy `usdToTargetRate`/`usdToBDTRate` pair is obsolete as of 2026-08-13
 * and no longer sent - kept commented, see buildLegacyRates.
 *
 * Both submit paths need them and they must agree, so they live here rather
 * than in either one - MultiVoucher365.jsx (batch, create-only) and
 * useVoucherSubmit.js (single, create AND edit). The React side of the same
 * feature is useVoucherRateFields.js.
 *
 * Where the values come from depends on the mode:
 *   create -> the form's own `rates` object, seeded from GetConversionRate
 *   edit   -> the master's own `rateInformation`, so re-saving a voucher
 *             preserves the rates it was originally booked at
 */

// reportingCurrencies may legitimately arrive as null/[]/{}, and a plain
// object would throw on .map - normalise before touching it.
const asArray = (value) => (Array.isArray(value) ? value : []);

const toNumber = (value) => {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const sameCode = (a, b) =>
  !!a && !!b && a.toLowerCase() === String(b).toLowerCase();

// -------------------- Rate type (Bank / IATA) --------------------

export const RATE_TYPE_CODE = { BANK: 'bank', IATA: 'iata' };

// GetConversionRate answers with BOTH columns on every row; which one applies
// is the voucher's Rate Type. Company setup's `hasIATARate` decides whether the
// user gets to choose at all - when it's false the IATA column is a mirror of
// the Bank one (ReportingCurrencyRepeater.jsx keeps them in sync), so Bank is
// both the default and the only meaningful option.
const RATE_COLUMN = {
  [RATE_TYPE_CODE.BANK]: 'usdToTargetRateBank',
  [RATE_TYPE_CODE.IATA]: 'usdToTargetRateIATA'
};

// GetDropdownForRateTypes' Bank entry. Only used as a floor for when that
// dropdown hasn't resolved yet (or isn't rendered at all because hasIATARate
// is false) - a real option's id always wins over it.
export const DEFAULT_RATE_TYPE_ID = 1;

/**
 * A rate-type dropdown option -> which conversion column it selects.
 * Matched on the option NAME rather than its id: the id is backend data that
 * could be renumbered, while "Bank"/"IATA" is what the column split means.
 * Anything unrecognised falls back to Bank, never to a missing column.
 */
export const toRateTypeCode = (option) =>
  option?.name?.toLowerCase().includes('iata')
    ? RATE_TYPE_CODE.IATA
    : RATE_TYPE_CODE.BANK;

/**
 * Loose id comparison, deliberately.
 *
 * A saved voucher comes back with `rateType` as a STRING ("1") while the
 * dropdown's own options carry numbers, and `1 === '1'` is false - which reads
 * as "no such option" and silently resets the voucher to Bank. Both call sites
 * coerce at their own boundary (useJournalForm.js on hydration,
 * useVoucherSubmit.js/MultiVoucher365.jsx on submit); this is the backstop so a
 * stray string can never cause a silent reset again.
 */
export const isSameRateTypeId = (a, b) =>
  a !== undefined && a !== null && b !== undefined && b !== null
    ? String(a) === String(b)
    : false;

/**
 * A stored rateType ID -> its column code, via the dropdown's own options.
 *
 * Only the id is kept in form state, so both the entry form and the submit
 * builder have to translate it back through the same option list. Bank when the
 * id matches nothing (options still loading, or a since-deleted rate type),
 * which is also the value every voucher defaults to.
 */
export const resolveRateTypeCode = (rateTypeOptions, rateTypeId) => {
  const selected = asArray(rateTypeOptions).find((option) =>
    isSameRateTypeId(option?.id, rateTypeId)
  );

  return selected ? toRateTypeCode(selected) : RATE_TYPE_CODE.BANK;
};

export const rateColumnFor = (rateTypeCode) =>
  RATE_COLUMN[rateTypeCode] ?? RATE_COLUMN[RATE_TYPE_CODE.BANK];

// -------------------- Dynamic rate field names --------------------

/**
 * Rate fields live under one `rates` OBJECT keyed by currency id, not as
 * flat `rate_<guid>` siblings.
 *
 * The set of currencies is derived from company setup, so it can change under a
 * mounted form (different active branch, company setup edited). A nested object
 * can be replaced wholesale with a single setValue, which drops the keys that
 * no longer apply; flat sibling keys would linger in form state and be picked
 * up by validation and the payload builder as phantom currencies.
 *
 * GUIDs carry no `.` or `[`, so they are safe as a lodash/RHF path segment.
 */
export const RATES_FIELD = 'rates';

export const rateFieldName = (currencyId, namePrefix = '') =>
  `${namePrefix}${RATES_FIELD}.${currencyId}`;

// -------------------- Reporting currencies --------------------

/**
 * companyInfo.reportingCurrencies, normalised and de-duplicated by id.
 *
 * Shape as of the Bank/IATA split:
 *   { id, code, initialBankRate, initialIATARate }
 * Older records still carry a single pre-split `initialRate`, which company
 * setup itself falls back to (create-or-update-company.component.jsx) - kept
 * here for the same reason.
 */
export const buildReportingCurrencyList = (reportingCurrencies) => {
  const seen = new Set();

  return asArray(reportingCurrencies).reduce((list, currency) => {
    const id = currency?.id;
    const key = id ?? currency?.code?.toLowerCase();
    if (!key || seen.has(key)) return list;

    seen.add(key);
    list.push({
      id: id ?? null,
      code: currency?.code ?? null,
      initialBankRate: currency?.initialBankRate ?? currency?.initialRate,
      initialIATARate: currency?.initialIATARate ?? currency?.initialRate
    });
    return list;
  }, []);
};

/**
 * Is this reporting currency the active branch's own?
 *
 * Matched by id first (GUIDs, authoritative) and by code only as a fallback -
 * codes vary in case and are not guaranteed unique, but they are all a
 * pre-GUID-migration branch record may carry.
 */
export const isBranchCurrency = (currency, activeBranch) => {
  if (currency?.id && activeBranch?.currencyId)
    return currency.id === activeBranch.currencyId;

  return sameCode(currency?.code, activeBranch?.currencyCode);
};

/**
 * Every rate in this system is quoted per US dollar - company setup stores them
 * that way and GetConversionRate answers that way - so USD's own row is always
 * "1 USD = 1 USD". It is a fixed identity, not something to fill in, so it never
 * gets an input.
 */
export const isBaseConversionCurrency = (currency) =>
  sameCode(currency?.code, 'USD');

/**
 * The currencies that get a rate INPUT.
 *
 * Every reporting currency except USD (see above) - the branch's OWN currency
 * included and editable, since it is quoted per dollar exactly like the rest.
 * A branch whose currency is not in the reporting list is appended, because its
 * rate is still needed for `usdToBranchCurrencyRate`.
 *
 * Order follows the reporting list as company setup returned it - tab order is
 * DOM order, so this has to be stable across refetches.
 */
/**
 * The reporting list with the active branch's own currency guaranteed present.
 *
 * A branch can transact in a currency the company does not REPORT in, so its
 * rate still has to be collected and sent. Appended rather than inserted, so
 * the reporting list's own order - which is tab order - is left alone.
 *
 * Shared by the INPUT list and the PAYLOAD list deliberately. They used to
 * disagree: only the input list appended the branch, so a branch currency
 * outside the reporting list got a rate field on screen but no entry in
 * `exchangeRateInfo`, and reached the backend as `usdToBranchCurrencyRate`
 * alone. The rate is now carried in both keys, same value.
 */
export const withBranchCurrency = (list, activeBranch) => {
  const currencies = asArray(list);

  if (
    !activeBranch?.currencyId ||
    currencies.some((currency) => isBranchCurrency(currency, activeBranch))
  )
    return currencies;

  return [
    ...currencies,
    {
      id: activeBranch.currencyId,
      code: activeBranch.currencyCode ?? null,
      // Not in company setup, so it has no configured seed - its rate can only
      // come from the form or from GetConversionRate.
      initialBankRate: undefined,
      initialIATARate: undefined
    }
  ];
};

export const buildRateCurrencies = (reportingCurrencies, activeBranch) =>
  withBranchCurrency(
    buildReportingCurrencyList(reportingCurrencies),
    activeBranch
  ).filter((currency) => currency?.id && !isBaseConversionCurrency(currency));

// -------------------- Rate resolution --------------------

/** One currency's rate out of the GetConversionRate rows, for the chosen type. */
export const resolveConversionRate = (
  conversionRates,
  currency,
  rateTypeCode
) => {
  const rows = asArray(conversionRates);

  const match =
    rows.find((row) => row?.currencyId && row.currencyId === currency?.id) ??
    rows.find((row) => sameCode(row?.currencyCode, currency?.code));

  return toNumber(match?.[rateColumnFor(rateTypeCode)]);
};

/** The company-configured seed, used when the date has no conversion row. */
export const resolveInitialRate = (currency, rateTypeCode) =>
  toNumber(
    rateTypeCode === RATE_TYPE_CODE.IATA
      ? currency?.initialIATARate
      : currency?.initialBankRate
  );

/** Conversion row first, company seed second, null when neither knows. */
export const resolveCurrencyRate = (
  conversionRates,
  currency,
  rateTypeCode
) => {
  const live = resolveConversionRate(conversionRates, currency, rateTypeCode);
  return live ?? resolveInitialRate(currency, rateTypeCode);
};

/**
 * The branch's own "1 USD = <branch currency>" rate.
 *
 * GetConversionRate is queried with the active branch's CurrencyId but still
 * answers with an ARRAY (every reporting currency at once), so the branch's own
 * row has to be picked out rather than assumed to be [0].
 */
export const resolveBranchCurrencyRate = (
  conversionRates,
  activeBranch,
  rateTypeCode
) => {
  const rows = asArray(conversionRates);
  if (!rows.length) return null;

  const match =
    rows.find((row) => row?.currencyId === activeBranch?.currencyId) ??
    rows.find((row) => sameCode(row?.currencyCode, activeBranch?.currencyCode)) ??
    // The endpoint was already filtered by CurrencyId, so a lone row IS the
    // branch's rate even if the id/code didn't line up. With several rows and
    // no match there is no way to tell which one is the branch's - send
    // nothing rather than guess wrong.
    (rows.length === 1 ? rows[0] : null);

  return toNumber(match?.[rateColumnFor(rateTypeCode)]);
};

// -------------------- Payload builders --------------------

/**
 * `exchangeRateInfo` for a NEW voucher: every reporting currency (the branch's
 * own included), valued from the form's `rates` object where the user has one
 * and re-resolved from the live rates otherwise.
 *
 * The branch's own currency has no input, so it always comes from
 * resolveBranchCurrencyRate - which additionally handles the "one unmatched
 * row must be the branch's" case that a per-currency lookup can't.
 */
export const buildExchangeRateInfo = ({
  reportingCurrencies,
  rateValues = {},
  conversionRates = [],
  activeBranch = null,
  rateTypeCode = RATE_TYPE_CODE.BANK
} = {}) =>
  withBranchCurrency(
    buildReportingCurrencyList(reportingCurrencies),
    activeBranch
  ).map((currency) => {
    const entered = toNumber(rateValues?.[currency?.id]);

    const resolved = isBranchCurrency(currency, activeBranch)
      ? (resolveBranchCurrencyRate(
          conversionRates,
          activeBranch,
          rateTypeCode
        ) ?? resolveInitialRate(currency, rateTypeCode))
      : resolveCurrencyRate(conversionRates, currency, rateTypeCode);

    return {
      currencyId: currency?.id ?? null,
      code: currency?.code ?? null,
      // A 0 the user actually typed can't be told apart from an empty field
      // here, and 0 is never a valid rate anyway - fall through to the
      // resolved value either way.
      rate: (entered > 0 ? entered : resolved) ?? 0
    };
  });

/**
 * Edit mode: rebuild the payload list from the master's saved rates.
 *
 * GetModuleWiseTransactionById returns them as
 * `rateInformation.currencyRates: [{ code, rate }]` - note it carries NO
 * currencyId, while the payload needs one. The id is recovered by matching the
 * code against companyInfo.reportingCurrencies (the same list the voucher was
 * built from in the first place), falling back to null for a currency that has
 * since been removed from the company setup rather than dropping the row.
 */
export const buildSavedExchangeRateInfo = (
  savedCurrencyRates,
  reportingCurrencies,
  { activeBranch = null, branchRate = null } = {}
) => {
  // Includes the branch's own currency, so a saved row for a currency outside
  // the reporting list still recovers a real id instead of null.
  const currencies = withBranchCurrency(
    buildReportingCurrencyList(reportingCurrencies),
    activeBranch
  );

  const idByCode = new Map(
    currencies
      .filter((currency) => currency?.code)
      .map((currency) => [currency.code.toLowerCase(), currency?.id ?? null])
  );

  const entries = asArray(savedCurrencyRates).map((currency) => ({
    currencyId: idByCode.get(currency?.code?.toLowerCase()) ?? null,
    code: currency?.code ?? null,
    rate: toNumber(currency?.rate) ?? 0
  }));

  // The master keeps the branch's rate under `usdToBranchCurrencyRate`, NOT
  // inside `currencyRates` - so a voucher saved before the branch currency was
  // carried here has no entry for it. Append one from that same saved rate
  // rather than re-resolving from today's rows: re-saving an old voucher must
  // not re-book it, and the two keys have to agree on update exactly as they
  // now do on create.
  const hasBranch = entries.some(
    (entry) =>
      (entry?.currencyId && entry.currencyId === activeBranch?.currencyId) ||
      sameCode(entry?.code, activeBranch?.currencyCode)
  );

  if (!hasBranch && activeBranch?.currencyId) {
    entries.push({
      currencyId: activeBranch.currencyId,
      code: activeBranch.currencyCode ?? null,
      rate: toNumber(branchRate) ?? 0
    });
  }

  return entries;
};

/**
 * OBSOLETE (2026-08-13) - `usdToTargetRate` / `usdToBDTRate` are no longer sent
 * by either submit path. `usdToBranchCurrencyRate` carries the branch's own rate
 * and `exchangeRateInfo` carries every currency, so this flat pair (a leftover
 * from the fixed USD/BDT two-field UI) is redundant.
 *
 * Kept commented rather than deleted, per instruction, along with the two
 * `...buildLegacyRates(...)` spreads in buildRatePayload below - uncommenting
 * all three restores both keys on single voucher (create AND edit) and batch at
 * once, since both builders spread the same buildRatePayload result.
 *
 * `usdToTargetRate` was by definition the branch's own rate; `usdToBDTRate` was
 * BDT's entry when BDT is one of the reporting currencies, and the branch rate
 * itself otherwise (what the old two-field UI collapsed to whenever the branch
 * WAS BDT). Both floored at 1 rather than null, so a missing rate could not
 * silently book a voucher at zero.
 */
// const buildLegacyRates = (branchRate, exchangeRateInfo) => {
//   const bdt = asArray(exchangeRateInfo).find((entry) =>
//     sameCode(entry?.code, 'bdt')
//   );
//
//   return {
//     usdToTargetRate: branchRate > 0 ? branchRate : 1,
//     usdToBDTRate: bdt?.rate > 0 ? bdt.rate : branchRate > 0 ? branchRate : 1
//   };
// };

/**
 * The single entry point both submit builders call - returns every rate key of
 * the voucher payload, sourced from the saved master in edit mode and from the
 * form/live API otherwise.
 *
 * Two keys now: `usdToBranchCurrencyRate` + `exchangeRateInfo`. The legacy
 * `usdToTargetRate`/`usdToBDTRate` pair is obsolete and commented out - see
 * buildLegacyRates.
 *
 * @param {object|null} savedRateInformation invoiceEditData?.rateInformation - falsy on create
 * @param {Array}  conversionRates   GetConversionRate response rows
 * @param {object} activeBranch      getActiveBranch()
 * @param {Array}  reportingCurrencies companyInfo?.reportingCurrencies
 * @param {object} rateValues        the form's `rates` object, keyed by currency id
 * @param {string} rateTypeCode      'bank' | 'iata'
 */
export const buildRatePayload = ({
  savedRateInformation = null,
  conversionRates = [],
  activeBranch = null,
  reportingCurrencies = [],
  rateValues = {},
  rateTypeCode = RATE_TYPE_CODE.BANK
} = {}) => {
  if (savedRateInformation) {
    const savedBranchRate = toNumber(
      savedRateInformation?.usdToBranchCurrencyRate
    );

    // Deliberately NOT recomputed from today's GetConversionRate: editing a
    // voucher must not silently re-book it at a newer rate. If the saved
    // value is missing/unparseable, fall through to the live rate rather
    // than sending null.
    const branchRate =
      savedBranchRate ??
      resolveBranchCurrencyRate(conversionRates, activeBranch, rateTypeCode);

    const exchangeRateInfo = buildSavedExchangeRateInfo(
      savedRateInformation?.currencyRates,
      reportingCurrencies,
      { activeBranch, branchRate }
    );

    return {
      usdToBranchCurrencyRate: branchRate,
      exchangeRateInfo
      // OBSOLETE - see buildLegacyRates above.
      // ...buildLegacyRates(branchRate, exchangeRateInfo)
    };
  }

  // [{ currencyId: '8b6c9b8d-...', code: 'BDT', rate: 122 }, ...]
  const exchangeRateInfo = buildExchangeRateInfo({
    reportingCurrencies,
    rateValues,
    conversionRates,
    activeBranch,
    rateTypeCode
  });

  // The branch's own rate travels in the form's `rates` object - prefer that
  // over re-reading the API rows so the payload can never disagree with what
  // was on screen. On a single-currency company there is no input, so `rates`
  // may not carry it and the live rows answer instead.
  const enteredBranchRate = toNumber(rateValues?.[activeBranch?.currencyId]);

  // Last resort: the branch's own entry in the list just built. Taking it from
  // there rather than re-resolving means usdToBranchCurrencyRate and
  // exchangeRateInfo can't disagree - which they did when the date had no
  // conversion rows at all, since only buildExchangeRateInfo fell back to the
  // company's configured seed.
  const branchEntryRate = toNumber(
    exchangeRateInfo.find(
      (entry) =>
        (entry?.currencyId && entry.currencyId === activeBranch?.currencyId) ||
        sameCode(entry?.code, activeBranch?.currencyCode)
    )?.rate
  );

  const branchRate =
    (enteredBranchRate > 0 ? enteredBranchRate : null) ??
    resolveBranchCurrencyRate(conversionRates, activeBranch, rateTypeCode) ??
    (branchEntryRate > 0 ? branchEntryRate : null);

  return {
    usdToBranchCurrencyRate: branchRate,
    exchangeRateInfo
    // OBSOLETE - see buildLegacyRates above.
    // ...buildLegacyRates(branchRate, exchangeRateInfo)
  };
};

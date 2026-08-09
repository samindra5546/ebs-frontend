/**
 * Shared builders for the voucher payload's `usdToBranchCurrencyRate` and
 * `exchangeRateInfo` keys.
 *
 * Both submit paths need them and they must agree, so they live here rather
 * than in either one - MultiVoucher365.jsx (batch, create-only) and
 * useVoucherSubmit.js (single, create AND edit).
 *
 * Where the values come from depends on the mode:
 *   create -> GetConversionRate (rate) + companyInfo.reportingCurrencies (list)
 *   edit   -> the master's own `rateInformation`, so re-saving a voucher
 *             preserves the rates it was originally booked at
 */

// GetConversionRate is queried with the active branch's CurrencyId, but it
// still answers with an ARRAY (single voucher's useCurrencyRates.js loops it
// looking for two different currencies at once), so the branch's own row has
// to be picked out rather than assumed to be [0].
//
// Rate Type is hardcoded/disabled right now, and its default is Bank - so
// usdToTargetRateBank is the column read here. If Rate Type ever becomes a
// real user choice again, this is where IATA has to become selectable
// (usdToTargetRateIATA), same as handleCurrencyCategory does per voucher.
const BRANCH_RATE_KEY = 'usdToTargetRateBank';

export const resolveBranchCurrencyRate = (conversionRates, activeBranch) => {
  const rates = Array.isArray(conversionRates) ? conversionRates : [];
  if (!rates.length) return null;

  const branchCurrencyCode = activeBranch?.currencyCode?.toLowerCase();

  const match =
    rates.find((rate) => rate?.currencyId === activeBranch?.currencyId) ??
    rates.find(
      (rate) => rate?.currencyCode?.toLowerCase() === branchCurrencyCode
    ) ??
    // The endpoint was already filtered by CurrencyId, so a lone row IS the
    // branch's rate even if the id/code didn't line up. With several rows and
    // no match there is no way to tell which one is the branch's - send
    // nothing rather than guess wrong.
    (rates.length === 1 ? rates[0] : null);

  const rate = parseFloat(match?.[BRANCH_RATE_KEY]);
  return Number.isFinite(rate) ? rate : null;
};

// reportingCurrencies may legitimately arrive as null/[]/{}, and a plain
// object would throw on .map - normalise before touching it.
const asArray = (value) => (Array.isArray(value) ? value : []);

// companyInfo.reportingCurrencies is [{ id, code, initialRate }] - renamed to
// the payload's own { currencyId, code, rate } shape.
export const buildExchangeRateInfo = (reportingCurrencies) =>
  asArray(reportingCurrencies).map((currency) => ({
    currencyId: currency?.id ?? null,
    code: currency?.code ?? null,
    rate: parseFloat(currency?.initialRate) || 0
  }));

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
  reportingCurrencies
) => {
  const idByCode = new Map(
    asArray(reportingCurrencies)
      .filter((currency) => currency?.code)
      .map((currency) => [currency.code.toLowerCase(), currency?.id ?? null])
  );

  return asArray(savedCurrencyRates).map((currency) => ({
    currencyId: idByCode.get(currency?.code?.toLowerCase()) ?? null,
    code: currency?.code ?? null,
    rate: parseFloat(currency?.rate) || 0
  }));
};

/**
 * The single entry point both submit builders call - returns the two payload
 * keys, sourced from the saved master in edit mode and from the live
 * API/company setup otherwise.
 *
 * @param {object|null} savedRateInformation invoiceEditData?.rateInformation - falsy on create
 * @param {Array} conversionRates            GetConversionRate response rows
 * @param {object} activeBranch              getActiveBranch()
 * @param {Array} reportingCurrencies        companyInfo?.reportingCurrencies
 */
export const buildRatePayload = ({
  savedRateInformation = null,
  conversionRates = [],
  activeBranch = null,
  reportingCurrencies = []
} = {}) => {
  if (savedRateInformation) {
    const savedRate = parseFloat(savedRateInformation?.usdToBranchCurrencyRate);

    return {
      // Deliberately NOT recomputed from today's GetConversionRate: editing a
      // voucher must not silently re-book it at a newer rate. If the saved
      // value is missing/unparseable, fall through to the live rate rather
      // than sending null.
      usdToBranchCurrencyRate: Number.isFinite(savedRate)
        ? savedRate
        : resolveBranchCurrencyRate(conversionRates, activeBranch),
      exchangeRateInfo: buildSavedExchangeRateInfo(
        savedRateInformation?.currencyRates,
        reportingCurrencies
      )
    };
  }

  return {
    usdToBranchCurrencyRate: resolveBranchCurrencyRate(
      conversionRates,
      activeBranch
    ),
    // [{ currencyId: '8b6c9b8d-...', code: 'BDT', rate: 1.0 }, ...]
    exchangeRateInfo: buildExchangeRateInfo(reportingCurrencies)
  };
};

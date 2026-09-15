// --- third-party packages ---
import { ToWords } from 'to-words';

// --- local ---
import { currencyEntryFor } from './currencyCatalog';

/**
 * Amount-to-words, per currency.
 *
 * Two things have to follow the currency, not just one:
 *
 *  1. the UNIT NAMES - "Taka / Poisha" vs "Dollars / Cents";
 *  2. the GROUPING SYSTEM - en-BD/en-IN count in lakh and crore, so 1,000,000
 *     reads "Ten Lakh" there and "One Million" elsewhere. Spelling a USD amount
 *     with the lakh system is wrong even though every word is a real word.
 *
 * Unit names come from CurrencyList.json (the same 171-currency file the
 * Currency Setup dropdown uses), so adding a currency needs no change here.
 */

/**
 * LAST RESORT only - callers should hand in a resolved code.
 *
 * Every live caller now passes `resolveCurrencyCode(...)` (branchCurrency.js),
 * which falls back to the ACTIVE BRANCH's currency. This constant only catches
 * a caller that passes nothing at all, and it stays BDT purely so such a call
 * keeps its historical output rather than silently producing "One  And Fifty "
 * from an empty unit name.
 */
const DEFAULT_CURRENCY_CODE = 'BDT';

/**
 * Grouping fallback - NOT a currency assumption, and deliberately not derived
 * from the branch.
 *
 * This picks the numbering system, and it has to follow the AMOUNT's currency
 * rather than the viewer's: only BDT and INR count in lakh/crore (see
 * LOCALE_BY_CURRENCY), everything else groups in thousands/millions. Deriving
 * it from the active branch would spell a USD amount in lakhs for a BDT branch.
 */
const DEFAULT_LOCALE = 'en-US';

// Only these count in lakh/crore. Everything else uses the western grouping.
const LOCALE_BY_CURRENCY = {
  BDT: 'en-BD',
  INR: 'en-IN'
};

/**
 * Plurals, and two corrections to CurrencyList.json.
 *
 * CurrencyList.json carries no plural form, so without this every amount reads
 * "Fifty Six Cent" / "One Thousand Dollar". Only currencies that can actually
 * be transacted in are listed - for anything else the singular is reused rather
 * than inventing a plural, since a fabricated word on a financial document is
 * worse than a slightly stiff one.
 *
 * BDT also pins `subUnit` to "Paisa": CurrencyList.json says "Poisha", but the
 * converter this replaced was hardcoded to "Paisa" and that is what every
 * voucher printed so far says. Changing the wording of the primary currency is
 * a product decision, not a side effect of making the unit dynamic.
 */
const UNIT_OVERRIDES = {
  BDT: { subUnit: 'Paisa', subUnitPlural: 'Paisa', unitPlural: 'Taka' },
  USD: { unitPlural: 'Dollars', subUnitPlural: 'Cents' },
  GBP: { unitPlural: 'Pounds', subUnit: 'Penny', subUnitPlural: 'Pence' },
  EUR: { unitPlural: 'Euros', subUnitPlural: 'Cents' },
  INR: { unitPlural: 'Rupees', subUnitPlural: 'Paise' },
  AED: { unitPlural: 'Dirhams', subUnitPlural: 'Fils' },
  SAR: { unitPlural: 'Riyals', subUnitPlural: 'Halalas' },
  MYR: { unitPlural: 'Ringgit', subUnitPlural: 'Sen' },
  SGD: { unitPlural: 'Dollars', subUnitPlural: 'Cents' },
  AUD: { unitPlural: 'Dollars', subUnitPlural: 'Cents' },
  CAD: { unitPlural: 'Dollars', subUnitPlural: 'Cents' },
  JPY: { unitPlural: 'Yen', subUnitPlural: 'Sen' },
  CNY: { unitPlural: 'Yuan', subUnitPlural: 'Fen' },
  THB: { unitPlural: 'Baht', subUnitPlural: 'Satang' },
  PKR: { unitPlural: 'Rupees', subUnitPlural: 'Paise' },
  LKR: { unitPlural: 'Rupees', subUnitPlural: 'Cents' },
  NPR: { unitPlural: 'Rupees', subUnitPlural: 'Paise' }
};

/**
 * One converter per LOCALE, built lazily and cached.
 *
 * `localeCode` cannot be overridden per call - verified against to-words 3.7.0,
 * where passing `{ localeCode }` to convert() is silently ignored and the
 * instance's own locale still applies. `currencyOptions` CAN be overridden per
 * call, which is why only the locale needs its own instance.
 */
const converterCache = new Map();

const converterFor = (localeCode) => {
  if (!converterCache.has(localeCode)) {
    converterCache.set(
      localeCode,
      new ToWords({
        localeCode,
        converterOptions: {
          currency: true,
          ignoreDecimal: false,
          ignoreZeroCurrency: false,
          doNotAddOnly: false
        }
      })
    );
  }
  return converterCache.get(localeCode);
};

/**
 * Currency naming for to-words. Falls back to the raw code rather than to
 * Taka - a wrong-but-plausible currency name on a financial document is worse
 * than an unfamiliar one, since nothing on screen would contradict it.
 */
/**
 * to-words 3.7.0 ALWAYS reads `plural` and never the singular `name` - verified
 * directly: convert(1) with name/plural set to distinguishable strings returns
 * the plural. So "One Dollars" is unavoidable if `plural` is just handed the
 * plural form.
 *
 * The form is therefore chosen here, per amount, and written into BOTH fields.
 * Unit and fraction are decided independently, because they differ: 1.50 is
 * "One Dollar And Fifty Cents", 2.01 is "Two Dollars And One Cent".
 */
const currencyOptionsFor = (code, amount) => {
  const entry = currencyEntryFor(code);
  const override = UNIT_OVERRIDES[code] ?? {};

  const unit = override.unit || entry?.unit || code;
  const subUnit = override.subUnit || entry?.subUnit || 'Fraction';
  // No plural known -> reuse the singular rather than invent one.
  const unitPlural = override.unitPlural || unit;
  const subUnitPlural = override.subUnitPlural || subUnit;

  const absolute = Math.abs(amount);
  const majorUnits = Math.floor(absolute);
  const minorUnits = Math.round((absolute - majorUnits) * 100);

  const unitForm = majorUnits === 1 ? unit : unitPlural;
  const subUnitForm = minorUnits === 1 ? subUnit : subUnitPlural;

  return {
    name: unitForm,
    plural: unitForm,
    symbol: entry?.symbol ?? '',
    fractionalUnit: {
      name: subUnitForm,
      plural: subUnitForm,
      symbol: ''
    }
  };
};

/**
 * @param {number|string} amount
 * @param {string} currencyCode e.g. the voucher's `currencyInformationCode`,
 *   already passed through `resolveCurrencyCode` by the caller so an absent one
 *   becomes the active branch's currency rather than an assumed BDT.
 */
export const convertAmountToWords = (
  amount,
  currencyCode = DEFAULT_CURRENCY_CODE
) => {
  const code = (currencyCode || DEFAULT_CURRENCY_CODE).toUpperCase();
  const numericAmount = typeof amount === 'number' ? amount : Number(amount);

  if (!Number.isFinite(numericAmount)) return '';

  const locale = LOCALE_BY_CURRENCY[code] ?? DEFAULT_LOCALE;

  return converterFor(locale).convert(numericAmount, {
    currency: true,
    currencyOptions: currencyOptionsFor(code, numericAmount)
  });
};

/**
 * Back-compat default export: a BDT-configured instance with the same
 * `.convert(amount)` surface the previous singleton had, so the call sites that
 * have no currency in scope keep behaving exactly as before.
 */
const toWords = {
  convert: (amount) => convertAmountToWords(amount, DEFAULT_CURRENCY_CODE)
};

export default toWords;

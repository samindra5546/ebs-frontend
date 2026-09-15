// --- local ---
import CurrencyList from './CurrencyList.json';

/**
 * Lookup over CurrencyList.json - the same 171-currency file the Currency Setup
 * dropdown uses.
 *
 * Deliberately free of any session/branch dependency: numberToWordsBD imports
 * this and has to stay a pure formatter. Branch-aware resolution lives next
 * door in branchCurrency.js.
 */
const CURRENCY_BY_CODE = new Map(
  (CurrencyList ?? [])
    .filter((entry) => entry?.code)
    .map((entry) => [entry.code.toUpperCase(), entry])
);

export const currencyEntryFor = (code) =>
  CURRENCY_BY_CODE.get(String(code ?? '').toUpperCase()) ?? null;

/**
 * The symbol for a currency CODE.
 *
 * Deriving the symbol rather than accepting it as a second input is the whole
 * point: a code and a symbol supplied separately can describe different
 * currencies, and did - AssetRegistrationCreate and DepreciationSchedulerInfo
 * both passed a real code alongside `currencyInformationSymbol: ''`, so the
 * voucher header rendered "(BDT - )", dangling separator included.
 *
 * Returns '' for a code the catalogue does not know, so a caller prints the
 * code on its own instead of a separator with nothing after it.
 */
export const currencySymbolFor = (code) => currencyEntryFor(code)?.symbol ?? '';

/**
 * The currency label for a column header: "BDT - ৳", or "BDT" when the
 * catalogue has no symbol for it, or '' when there is no currency at all.
 *
 * Returned WITHOUT brackets so a caller can decide whether to render anything:
 * `(${label})` on an empty label would print a bare "()".
 */
export const formatCurrencyLabel = (code) => {
  if (!code) return '';

  const symbol = currencySymbolFor(code);
  return symbol ? `${code} - ${symbol}` : code;
};

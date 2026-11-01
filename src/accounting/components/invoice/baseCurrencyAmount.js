// --- @accounting module ---
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';

/**
 * Company base-currency figures for the voucher details screen
 * (InvoiceCommonDetails) and its PDF (transactionPDFMaker).
 *
 * Shared so the two cannot disagree about when the Base Amount column appears
 * or what it holds - the PDF must print exactly what was on screen.
 */

const sameCode = (a, b) =>
  String(a ?? '')
    .trim()
    .toUpperCase() ===
  String(b ?? '')
    .trim()
    .toUpperCase();

const toNumberOrNull = (value) => {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) ? number : null;
};

/**
 * The Base Amount column appears only when the active branch transacts in a
 * currency other than the company's base currency. On a base-currency branch it
 * would just repeat the Dr./Cr. figures. Read at CALL time, like
 * resolveCurrencyCode, since the active branch changes while the app runs.
 */
export const isBaseAmountShown = (baseCurrencyCode) => {
  const branchCurrencyCode = getActiveBranch()?.currencyCode;

  return (
    Boolean(baseCurrencyCode && branchCurrencyCode) &&
    !sameCode(baseCurrencyCode, branchCurrencyCode)
  );
};

/**
 * `exchangeRateInfo` arrives as a JSON STRING on every detail row:
 *   '[{"Code":"BDT","Amount":11092.54351,"CurrencyId":"…","ConversionRate":144.05901}, …]'
 * An array is accepted too, and anything unparseable reads as no entries rather
 * than throwing mid-render.
 */
const parseExchangeRateInfo = (exchangeRateInfo) => {
  if (Array.isArray(exchangeRateInfo)) return exchangeRateInfo;
  if (typeof exchangeRateInfo !== 'string' || !exchangeRateInfo.trim())
    return [];

  try {
    const parsed = JSON.parse(exchangeRateInfo);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/**
 * The row's amount in the base currency - the `Amount` of the entry whose
 * `Code` is the base currency - formatted for the Base Amount cell.
 *
 * Absolute, like the Debit/Credit cells beside it: the backend signs credit
 * legs negative, but the row's side is already shown by which of Debit/Credit
 * holds its amount. Blank when the row has no such entry, rather than a 0.00
 * that would read as a real figure.
 */
export const formatBaseAmount = (exchangeRateInfo, baseCurrencyCode) => {
  const entry = parseExchangeRateInfo(exchangeRateInfo).find((item) =>
    sameCode(item?.Code ?? item?.code, baseCurrencyCode)
  );
  const amount = toNumberOrNull(entry?.Amount ?? entry?.amount);

  return amount === null ? '' : amountFormatter(Math.abs(amount));
};

/**
 * The "Converted to" row's rate: the voucher master's `baseToBranchCurrencyRate`,
 * base-currency units per ONE branch-currency unit (INR branch, BDT base: 100
 * means 1 INR = 100 BDT, so 50 INR -> `totalInBaseCurrency` 5,000). Sent by the
 * backend, not derived here. 2 decimals, grouped like every other figure on the
 * voucher; blank when absent, so the label drops the brackets instead of
 * showing "(0.00)".
 */
export const formatBaseConversionRate = (baseToBranchCurrencyRate) => {
  const rate = toNumberOrNull(baseToBranchCurrencyRate);

  return rate ? amountFormatter(rate) : '';
};

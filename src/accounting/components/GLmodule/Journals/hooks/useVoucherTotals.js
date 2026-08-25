import { convertAmountToWords } from '@/accounting/utils/numberToWordsBD';

/**
 * Derived totals for the single voucher entry table.
 *
 * Given the live list of rows, computes:
 * - totalAmounts(): { totalDrAmount, totalCrAmount, exTotalDrAmount, exTotalCrAmount }
 * - remainingAmounts() / exRemainingAmounts(): the imbalance (Dr vs Cr) for all / excluded rows
 * - amountInWords(): words ONLY when Dr === Cr (balance signal), else ''
 *
 * Returned as functions (not memoised values) to preserve the original render-time
 * recompute behavior exactly.
 */
/**
 * @param currencyCode the currency the rows are entered in (the active
 *   branch's). Optional so existing callers keep working; without it the words
 *   fall back to BDT, which is what every caller got before this was made
 *   currency-aware.
 */
export default function useVoucherTotals(
  transactionDetailsGlobalsList,
  currencyCode
) {
  const totalAmounts = () => {
    let totalDrAmount = 0;
    let totalCrAmount = 0;

    let exTotalDrAmount = 0;
    let exTotalCrAmount = 0;

    transactionDetailsGlobalsList?.forEach((item) => {
      const drAmount = parseFloat(item?.drAmount) || 0;
      const crAmount = parseFloat(item?.crAmount) || 0;

      // Total amounts (all rows)
      if (!isNaN(drAmount)) totalDrAmount += drAmount;
      if (!isNaN(crAmount)) totalCrAmount += crAmount;

      // Excluded totals (excluding rows where isIgnore === true)
      if (item?.isIgnore) {
        if (!isNaN(drAmount)) exTotalDrAmount += drAmount;
        if (!isNaN(crAmount)) exTotalCrAmount += crAmount;
      }
    });

    return {
      totalDrAmount: parseFloat(totalDrAmount.toFixed(2)),
      totalCrAmount: parseFloat(totalCrAmount.toFixed(2)),

      exTotalDrAmount: parseFloat(exTotalDrAmount.toFixed(2)),
      exTotalCrAmount: parseFloat(exTotalCrAmount.toFixed(2))
    };
  };

  // Helper for remaining amount calculation
  const calculateRemainingAmounts = (drAmount, crAmount) => {
    const diff = drAmount - crAmount;

    if (diff === 0) {
      return { remainingCrAmount: '0.00', remainingDrAmount: '0.00' };
    } else if (diff > 0) {
      return { remainingCrAmount: diff.toFixed(2), remainingDrAmount: '0.00' };
    } else {
      return {
        remainingCrAmount: '0.00',
        remainingDrAmount: Math.abs(diff).toFixed(2)
      };
    }
  };

  const remainingAmounts = () =>
    calculateRemainingAmounts(
      totalAmounts().totalDrAmount,
      totalAmounts().totalCrAmount
    );

  const exRemainingAmounts = () =>
    calculateRemainingAmounts(
      totalAmounts().exTotalDrAmount,
      totalAmounts().exTotalCrAmount
    );

  const amountInWords = () => {
    const totals = totalAmounts();
    if (totals.totalDrAmount === totals.totalCrAmount) {
      return convertAmountToWords(
        Math.max(totals.totalDrAmount, totals.totalCrAmount),
        currencyCode
      );
    }
    return '';
  };

  return { totalAmounts, remainingAmounts, exRemainingAmounts, amountInWords };
}

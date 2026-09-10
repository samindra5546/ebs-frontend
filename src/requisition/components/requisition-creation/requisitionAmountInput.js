import { handleDecimalInputs } from '@accounting/utils/commonFunc';

/**
 * onChange handler for the grouped money cells (Unit Price).
 *
 * `handleDecimalInputs` is the important half: it strips everything but digits
 * and '.', so the comma separators that `groupSeparatedAmount` renders never
 * reach form state. Without that, form state would hold "1,234.56", and
 * `Number()` of that is NaN - the row amount, the grand total and the payload
 * would all break.
 *
 * `fnFixTwoDecimal` CANNOT be reused here: its regex rejects any string
 * containing a comma, so it would treat the grouped display value as invalid
 * and chop a real digit off the end on every keystroke.
 *
 * The clamp is because `handleDecimalInputs` allows 5 decimals while money here
 * is 2 - which is what `fnFixTwoDecimal` used to enforce. Quantity keeps
 * `fnFixTwoDecimal`; it is not money and is not grouped.
 */
export const formatGroupedAmountInput = (e) => {
  handleDecimalInputs(e);
  const [whole, decimals] = e.target.value.split('.');
  if (decimals?.length > 2) {
    e.target.value = `${whole}.${decimals.slice(0, 2)}`;
  }
};

/** Sum of every row's amount, tolerant of blank/unparseable rows. */
export const sumDetailAmounts = (rows) =>
  (rows ?? []).reduce((total, row) => {
    const value = Number(row?.amount);
    return Number.isFinite(value) ? total + value : total;
  }, 0);

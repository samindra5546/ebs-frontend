export const ERROR_RESPONSE_MSG_FALLBACK_TEXT =
  'Something went wrong, please try after sometimes';

export const INVALID_TRANSACTION_NUMBER_TEXT =
  'Transaction Number is not valid.';

const amountFormatter = (amt) => {
  // Check if amt is a valid number
  const validAmount = typeof amt === 'number' ? amt : parseFloat(amt);

  // If validAmount is NaN, default to 0
  const formattedAmt = isNaN(validAmount) ? 0 : validAmount.toFixed(2);

  return new Intl.NumberFormat('en-IN', {
    style: 'decimal',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  }).format(formattedAmt);
};

export const parseAmountToNumber = (amt) => {
  const normalizedAmount =
    typeof amt === 'string' ? parseFloat(amt.replace(/,/g, '')) : amt;

  return isNaN(normalizedAmount) ? 0 : normalizedAmount;
};

export default amountFormatter;


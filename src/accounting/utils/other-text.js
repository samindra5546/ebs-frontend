export const ERROR_RESPONSE_MSG_FALLBACK_TEXT =
  'Something went wrong, please try after sometimes';

export const INVALID_TRANSACTION_NUMBER_TEXT =
  'Transaction Number is not valid.';

const amountFormatter = (amt) => {
  let formattedAmt = parseFloat(amt?.toFixed(2));

  return new Intl.NumberFormat('en-IN', {
    style: 'decimal',
    currency: 'BDT',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(formattedAmt);
};

export default amountFormatter;


export const ERROR_RESPONSE_MSG_FALLBACK_TEXT =
  'Something went wrong, please try after sometimes';

export const INVALID_TRANSACTION_NUMBER_TEXT =
  'Transaction Number is not valid.';

const amountFormatter = (amt) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'decimal',
    currency: 'BDT'
  }).format(amt);
};

export default amountFormatter;


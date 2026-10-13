// --- third-party packages ---
import * as yup from 'yup';

// --- @accounting module ---
import { handleDecimalInputs } from '@accounting/utils/commonFunc';

export const PAYEE_MAX_LENGTH = 100;

/** A fresh Date per call, so a tab left open overnight never seeds yesterday. */
export const buildChequeFormDefaults = () => ({
  chequeDate: new Date(),
  payeeName: '',
  amount: '',
  amountInWords: '',
  isAccountPayee: true
});

/**
 * onChangeCustom for the grouped amount input - the same rule as the voucher
 * Dr / Cr cells: digits and one '.', 13 whole digits, 2 decimals. It strips the
 * commas `groupSeparatedAmount` displays, so form state holds a plain number
 * string that `Number()` can read.
 */
export const sanitizeChequeAmountInput = (event) => {
  handleDecimalInputs(event);
  const [whole, decimals] = event.target.value.split('.');
  if (decimals?.length > 2) {
    event.target.value = `${whole}.${decimals.slice(0, 2)}`;
  }
};

export const chequeFormSchema = yup.object({
  chequeDate: yup
    .date()
    .nullable()
    .typeError('Cheque date is required')
    .required('Cheque date is required'),
  payeeName: yup
    .string()
    .trim()
    .required('Payee name is required')
    .max(
      PAYEE_MAX_LENGTH,
      `Payee name can be at most ${PAYEE_MAX_LENGTH} characters`
    ),
  amount: yup
    .string()
    .required('Amount is required')
    .test(
      'positive',
      'Amount must be greater than 0',
      (value) => Number(value) > 0
    )
});

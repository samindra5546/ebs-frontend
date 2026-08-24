import { getAmountSeparator } from '@/utilities/localStorage';
import Swal from 'sweetalert2';

export const ERROR_RESPONSE_MSG_FALLBACK_TEXT =
  'Something went wrong, please try after sometimes';

export const INVALID_TRANSACTION_NUMBER_TEXT =
  'Transaction Number is not valid.';

const LAKH_CRORE_CURRENCIES = new Set(['bdt', 'inr']);
const DEFAULT_AMOUNT_LOCALE = 'en-US';
const LAKH_CRORE_AMOUNT_LOCALE = 'en-IN';

const localeSupport = new Map();

const isSupportedLocale = (code) => {
  if (!code) return false;
  if (!localeSupport.has(code)) {
    try {
      new Intl.NumberFormat(code);
      localeSupport.set(code, true);
    } catch {
      localeSupport.set(code, false);
    }
  }
  return localeSupport.get(code);
};

const getAmountLocale = () => {
  const configuredCode = getAmountSeparator()?.code;
  if (isSupportedLocale(configuredCode)) return configuredCode;

  // const currencyCode = getActiveBranch()?.currencyCode?.toLowerCase();

  // return LAKH_CRORE_CURRENCIES.has(currencyCode)
  //   ? LAKH_CRORE_AMOUNT_LOCALE
  //   : DEFAULT_AMOUNT_LOCALE;

  return DEFAULT_AMOUNT_LOCALE;
};

const amountFormatter = (amt) => {
  // Check if amt is a valid number
  const validAmount = typeof amt === 'number' ? amt : parseFloat(amt);

  // If validAmount is NaN, default to 0
  const formattedAmt = isNaN(validAmount) ? 0 : validAmount.toFixed(2);

  return new Intl.NumberFormat(getAmountLocale(), {
    style: 'decimal',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  }).format(formattedAmt);
};

export const formatAmountWhileTyping = (amt) => {
  if (amt === null || amt === undefined || amt === '') return '';

  const [integerPart = '', ...decimalParts] = String(amt).split('.');
  const groupedInteger =
    integerPart && !Number.isNaN(Number(integerPart))
      ? amountFormatter(integerPart).split('.')[0]
      : integerPart;

  return `${groupedInteger}${decimalParts.length ? '.' : ''}${decimalParts.join('')}`;
};

export const parseAmountToNumber = (amt) => {
  const normalizedAmount =
    typeof amt === 'string' ? parseFloat(amt.replace(/,/g, '')) : amt;

  return isNaN(normalizedAmount) ? 0 : normalizedAmount;
};

export const checkForConfirmation = async ({
  title = 'Are you sure!',
  msg = 'You want to proceed? This action is irreversible and cannot be undone. Please confirm to continue.',
  isWarning = false,
  confirmButtonText = 'Yes, proceed'
} = {}) => {
  const result = await Swal.fire({
    title: title,
    html: msg,
    icon: isWarning ? 'warning' : 'question',
    ...(isWarning && {
      iconHtml:
        '<i class="fas fa-exclamation-triangle" style="font-size:48px; color:#d33; position:relative; top:-5px;"></i>'
    }),
    iconColor: isWarning ? '#d33' : undefined,
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: confirmButtonText,
    reverseButtons: true
  });
  return result.isConfirmed;
};

export const parseToIntOrNull = (value) => {
  return value && !isNaN(parseInt(value)) ? parseInt(value, 10) : null;
};

export const toPositiveIntOrNull = (value) => {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
};

export default amountFormatter;

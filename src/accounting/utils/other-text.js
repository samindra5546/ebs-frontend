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

/**
 * Escapes a value for interpolation into an HTML string.
 *
 * For the handful of Swal dialogs that genuinely need `html` - a copy icon
 * beside a voucher number, say - where `text` would drop the markup. Those
 * numbers come from the API, and Swal renders `html` as markup, so the value
 * has to be escaped even though a voucher number "should" be alphanumeric:
 * "should" is not a guarantee, and this costs nothing.
 *
 * Prefer `text:` and no escaping at all wherever the markup is not needed.
 */
export const escapeHtml = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[char]
  );

export const checkForConfirmation = async ({
  title = 'Are you sure!',
  msg = 'You want to proceed? This action is irreversible and cannot be undone. Please confirm to continue.',
  isWarning = false,
  confirmButtonText = 'Yes, proceed'
} = {}) => {
  const result = await Swal.fire({
    title: title,
    /**
     * `text`, NOT `html`.
     *
     * Was `html: msg`, and ~16 of this helper's callers interpolate API data
     * straight into that string - `item.accName`, `row.mrrNo`, `item.poNo`,
     * `data.documentNumber` and so on. Swal renders `html` as markup, so an
     * account or product named `<img src=x onerror=...>` executed on every one
     * of those confirmation dialogs. `text` is escaped.
     *
     * No caller needs markup here: they all pass plain prose (the one that
     * used <strong> was changed with this). Keep it that way - if emphasis is
     * ever genuinely needed, escape the interpolated values rather than
     * reopening `html` for all of them.
     */
    text: msg,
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

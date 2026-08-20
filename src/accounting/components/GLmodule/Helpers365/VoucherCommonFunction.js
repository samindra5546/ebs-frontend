import { handleDateDisable } from '../../common/AccDatePickerController';

const isValidDate = (value) => {
  if (!value) return false;
  const d = new Date(value);
  return !isNaN(d.getTime());
};

export const fnMinValueDate = (transactionData = {}) => {
  const { backdateTransAllowed = false, activeYearFromDate } = transactionData;

  if (isValidDate(activeYearFromDate) && backdateTransAllowed) {
    return new Date(activeYearFromDate);
  }

  return new Date();
};

export const fnMaxValueDate = (activeYearToDate = '') => {
  const today = new Date();

  if (isValidDate(activeYearToDate)) {
    const toDate = new Date(activeYearToDate);

    // return the smaller one between activeYearToDate and today
    return toDate < today ? toDate : today;
  }

  return today;
};

/**
 * The weekend / holiday / min / max arguments the voucher date picker is given,
 * derived from one financial-period payload. Kept here so the seeding check and
 * the picker are fed from the SAME derivation - if these ever disagree, a date
 * gets pre-selected that the picker itself refuses.
 *
 * @param {object} transactionData - `yearInfo.data` from API.FinancialDateTransaction
 */
export const fnVoucherDateConstraints = (transactionData = {}) => ({
  min: fnMinValueDate(transactionData),
  max: fnMaxValueDate(transactionData?.activeYearToDate),
  weekEnds: !transactionData?.weekendTransAllowed
    ? transactionData?.weekends
    : '',
  holidays: !transactionData?.holidayTransAllowed
    ? transactionData?.holidays
    : ''
});

/**
 * Would the voucher date picker accept this date?
 *
 * Voucher Date defaults to today, but today is not necessarily a day the company
 * may post on - with weekend or holiday transactions disallowed the picker
 * refuses today while the field still displays it. Callers use this to drop such
 * a seeded value and leave the field EMPTY.
 *
 * Deliberately no "nearest allowed date" fallback: picking a substitute date on
 * the user's behalf is a business decision the system should not be making, so
 * an unusable default is cleared and the user chooses from the calendar. Keeps
 * this rule to a single question with no search.
 */
export const fnIsVoucherDateAllowed = (date, transactionData = {}) => {
  if (!isValidDate(date)) return false;

  const { min, max, weekEnds, holidays } =
    fnVoucherDateConstraints(transactionData);

  return !handleDateDisable(min, max, date, weekEnds, holidays);
};

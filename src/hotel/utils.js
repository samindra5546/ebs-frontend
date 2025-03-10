import {
  HOTEL_BOOKING_STATUS,
  HOTEL_PAYMENT_STATUS
} from './constants/constants';

/**
 * Determines whether the "Initiate Refund" action should be shown based on booking, payment, and refund statuses.
 *
 * @param {Object} params - The status parameters.
 * @param {string} params.bookingStatus - The current status of the hotel booking.
 * @param {string} params.paymentStatus - The current status of the payment.
 * @param {boolean} params.refundStatus - Indicates whether a refund has already been initiated.
 * @param {number|string} params.refundAmount - The refund amount, expected to be a number or a string that represents a valid number.
 * @returns {boolean|null} - Returns `true` if the refund action should be shown, `false` otherwise. Returns `null` if neither booking nor payment status is provided.
 */
export function showInitiateRefundAction({
  bookingStatus,
  paymentStatus,
  refundStatus,
  refundAmount
}) {
  // If both bookingStatus and paymentStatus are missing, return null
  if (!bookingStatus && !paymentStatus) return null;

  // Show refund action if:
  // - Booking is cancelled
  // - Payment was successful
  // - Refund has not been initiated
  // - Refund amount is greater than 0
  return (
    bookingStatus === HOTEL_BOOKING_STATUS.CANCELLED &&
    paymentStatus === HOTEL_PAYMENT_STATUS.SUCCESS &&
    !refundStatus &&
    Number(refundAmount) > 0
  );
}

/**
 * Checks if a given string is a valid URL.
 *
 * @param {string} url - The URL string to validate.
 * @returns {boolean | null} - Returns `true` if valid, `false` if invalid, and `null` if the input is empty.
 */
export function isValidUrl(url) {
  // Return null if the input is empty or undefined
  if (!url) return null;

  try {
    // Attempt to create a new URL object (throws an error if invalid)
    new URL(url);
    return true;
  } catch {
    // If an error is thrown, the URL is invalid
    return false;
  }
}

/**
 * Determines whether to show the sales transaction action based on payment status and accounting posting status.
 *
 * @param {Object} params - The parameters for determining transaction visibility.
 * @param {HOTEL_PAYMENT_STATUS} params.paymentStatus - The payment status of the transaction.
 * @param {boolean} params.isAccountingPosted - Indicates whether the accounting entry has been posted.
 * @returns {boolean} - Returns `true` if the sales transaction action should be shown, otherwise `false`.
 */
export function showHotelSalesTransactionAction({
  paymentStatus,
  isAccountingPosted
}) {
  // If the accounting entry is already posted, do not show the action.
  if (isAccountingPosted) {
    return false;
  }

  // Show the action only if the payment status is successful and accounting is not posted.
  return paymentStatus === HOTEL_PAYMENT_STATUS.SUCCESS && !isAccountingPosted;
}

/**
 * Determines whether the hotel booking invoice download action should be shown.
 *
 * @param {Object} params - The parameters object.
 * @param {string} params.bookingStatus - The current booking status.
 * @returns {boolean} - Returns `true` if the booking status is "PAID", otherwise `false`.
 */
export function showHotelInvoiceDownloadAction({ bookingStatus }) {
  // Return false if bookingStatus is not provided
  if (!bookingStatus) return false;

  // Check if the booking status is "PAID" to allow invoice download
  return bookingStatus === HOTEL_BOOKING_STATUS.PAID;
}

/**
 * Determines whether the hotel email action should be shown.
 *
 * @param {Object} params - The parameters object.
 * @param {string} params.bookingStatus - The current booking status.
 * @returns {boolean} - Returns `true` if the booking status is "PAID", otherwise `false`.
 */
export function showHotelEmailAction({ bookingStatus }) {
  // Return false if bookingStatus is not provided
  if (!bookingStatus) return false;

  // Check if the booking status is "PAID" to allow invoice download
  return bookingStatus === HOTEL_BOOKING_STATUS.PAID;
}


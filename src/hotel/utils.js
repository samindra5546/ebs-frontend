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
 * @returns {boolean|null} - Returns `true` if the refund action should be shown, `false` otherwise. Returns `null` if neither booking nor payment status is provided.
 */
export function showInitiateRefundAction({
  bookingStatus,
  paymentStatus,
  refundStatus
}) {
  // If both bookingStatus and paymentStatus are missing, return null
  if (!bookingStatus && !paymentStatus) return null;

  // Show refund action if:
  // - Booking is cancelled
  // - Payment was successful
  // - Refund has not been initiated
  return (
    bookingStatus === HOTEL_BOOKING_STATUS.CANCELLED &&
    paymentStatus === HOTEL_PAYMENT_STATUS.SUCCESS &&
    !refundStatus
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


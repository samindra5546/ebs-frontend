const STATUS_CODES = {
  FLIGHT_FAILED_AUTO_TICKET: 100,
  FLIGHT_TICKET_MODERATION: 101,
  FLIGHT_BOOKING_CONFIRMED: 102,
  FLIGHT_TICKET_CONFIRMED: 103,
  FLIGHT_REFUND_REQUEST: 104,
  FLIGHT_REISSUE_REQUEST: 105,
  FLIGHT_INVOICE_PAYMENT_RECEIVED: 106,
  FLIGHT_TICKET_REFUNDED: 111,
  FLIGHT_TICKET_CANCELLED: 112,
  FLIGHT_TICKET_MANUAL_ISSUE: 113,
  FLIGHT_TICKET_REISSUED: 114,
  TOUR_PAYMENT_RECEIVED: 200,
  VISA_SERVICE_PAYMENT_RECEIVED: 300,
  INSURANCE_PAYMENT_RECEIVED: 400,
  GROUP_FARE_INQUIRY_REGISTRATION: 500,
  GROUP_FARE_PAYMENT_RECEIVED: 501,
  MEET_AND_GREET_INQUIRY_REGISTRATION: 600,
  GREETING_PAYMENT_RECEIVED: 601,
  SUPPORT_REQUEST: 1000
};

export const getNotificationActionPath = (notificationData) => {
  const { pushNotificationType, bookingId, bookingCode } =
    notificationData || {};

  if (isNaN(pushNotificationType) || (!bookingId && !bookingCode)) {
    return '';
  }

  switch (parseInt(pushNotificationType)) {
    case STATUS_CODES.FLIGHT_FAILED_AUTO_TICKET:
      return `/failed-auto-tickets/invoice-registry/${bookingId}`;

    case STATUS_CODES.FLIGHT_TICKET_MODERATION:
      return `/ticket-moderation/invoice-registry/${bookingId}`;

    case STATUS_CODES.FLIGHT_REFUND_REQUEST:
      return `/refund-requests/invoice-registry/${bookingId}`;

    case STATUS_CODES.FLIGHT_REISSUE_REQUEST:
      return `/reissue-requests/invoice-registry/${bookingId}`;

    case STATUS_CODES.GROUP_FARE_INQUIRY_REGISTRATION:
      return `/group-fare-inquiry-request-response/${bookingId}`;

    case STATUS_CODES.MEET_AND_GREET_INQUIRY_REGISTRATION:
      return `/greetings-inquiry-request-response/${bookingId}`;

    case STATUS_CODES.SUPPORT_REQUEST:
      return `/crm-unassigned-requests?search=${bookingCode}`;

    default:
      return '';
  }
};

export const getNotificationToastType = (typeId) => {
  // 'info' | 'success' | 'warning' | 'error'
  switch (parseInt(typeId)) {
    case STATUS_CODES.FLIGHT_FAILED_AUTO_TICKET:
      return 'warning';

    case STATUS_CODES.FLIGHT_BOOKING_CONFIRMED:
      return 'success';

    case STATUS_CODES.FLIGHT_TICKET_CONFIRMED:
      return 'success';

    default:
      return 'info';
  }
};

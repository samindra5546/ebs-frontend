const FLIGHT_FAILED_AUTO_TICKET = 100;
const FLIGHT_TICKET_MODERATION = 101;
const FLIGHT_REFUND_REQUEST = 104;
const FLIGHT_REISSUE_REQUEST = 105;
const GROUPFARE_INQUIRY_REGISTRATION = 500;
const GREETINGS_INQUIRY_REGISTRATION = 600;
const CRM_SUPPORT_REQUEST = 1000;

export const ERROR_NOTIFICATION_TYPES = [FLIGHT_FAILED_AUTO_TICKET];

export const getNotificationActionPath = (notificationData) => {
  const { pushNotificationType, bookingId, bookingCode } =
    notificationData || {};

  if (isNaN(pushNotificationType) || (!bookingId && !bookingCode)) {
    return '';
  }

  switch (parseInt(pushNotificationType)) {
    case FLIGHT_FAILED_AUTO_TICKET:
      return `/failed-auto-tickets/invoice-registry/${bookingId}`;

    case FLIGHT_TICKET_MODERATION:
      return `/ticket-moderation/invoice-registry/${bookingId}`;

    case FLIGHT_REFUND_REQUEST:
      return `/refund-requests/invoice-registry/${bookingId}`;

    case FLIGHT_REISSUE_REQUEST:
      return `/reissue-requests/invoice-registry/${bookingId}`;

    case GROUPFARE_INQUIRY_REGISTRATION:
      return `/group-fare-inquiry-request-response/${bookingId}`;

    case GREETINGS_INQUIRY_REGISTRATION:
      return `/greetings-inquiry-request-response/${bookingId}`;

    case CRM_SUPPORT_REQUEST:
      return `/crm-unassigned-requests?search=${bookingCode}`;

    default:
      return '';
  }
};

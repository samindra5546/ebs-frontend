export const FAILED_AUTO_TICKET = 100;
export const TICKET_MODERATION = 101;
export const GROUPFARE_INQUIRY_REGISTRATION = 500;
export const GREETINGS_INQUIRY_REGISTRATION = 600;

export const ERROR_NOTIFICATION_TYPES = [FAILED_AUTO_TICKET];

export const getNotificationActionPath = (pushNotificationType, bookingId) => {
  if (isNaN(pushNotificationType)) return '/';

  switch (parseInt(pushNotificationType)) {
    case FAILED_AUTO_TICKET:
      return `/failed-auto-tickets/invoice-registry/${bookingId}`;

    case TICKET_MODERATION:
      return `/ticket-moderation/invoice-registry/${bookingId}`;

    case GROUPFARE_INQUIRY_REGISTRATION:
      return `/group-fare-inquiry-request-response/${bookingId}`;

    case GREETINGS_INQUIRY_REGISTRATION:
      return `/greetings-inquiry-request-response/${bookingId}`;

    default:
      return '/';
  }
};

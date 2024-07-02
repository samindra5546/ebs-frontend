export const FAILED_PAYMENT = 1;
export const SUCCESSFUL_PAYMENT = 2;
export const PENDING_FOR_TICKET_MODERATION = 3;
export const ESCALATED_TICKET = 4;
export const AUTO_ISSUED_TICKET = 5;
export const MANUALLY_ISSUED_TICKET = 6;
export const TICKET_CANCELED = 7;
export const TICKET_VOID = 8;
export const TICKET_REFUND_REQUEST = 9;
export const TICKET_REFUNDED = 10;
export const TICKET_REISSUE_REQUEST = 11;
export const TICKET_REISSUED = 12;
export const TICKET_REFUND_REQUEST_FORWARDED = 13;

export const getUrlByTicketFinalStatus = (ticketStatus, bookingId) => {
  if (isNaN(ticketStatus)) return '/';

  switch (parseInt(ticketStatus)) {
    case FAILED_PAYMENT: // 1
      return `/failed-payments/invoice-registry/${bookingId}`;

    case SUCCESSFUL_PAYMENT: // 2
      return `/failed-auto-tickets/invoice-registry/${bookingId}`;

    case PENDING_FOR_TICKET_MODERATION: // 3
      return `/ticket-moderation/invoice-registry/${bookingId}`;

    case ESCALATED_TICKET: // 4
      return `/escalated-tickets/invoice-registry/${bookingId}`;

    case AUTO_ISSUED_TICKET: // 5
      return `/auto-issued-tickets/invoice-registry/${bookingId}`;

    case MANUALLY_ISSUED_TICKET: // 6
      return `/manually-issued-tickets/invoice-registry/${bookingId}`;

    case TICKET_CANCELED: // 7
      return `/cancelled-tickets/invoice-registry/${bookingId}`;

    case TICKET_VOID: // 8
      return `/void-tickets/invoice-registry/${bookingId}`;

    case TICKET_REFUND_REQUEST: // 9
      return `/refund-requests/invoice-registry/${bookingId}`;

    case TICKET_REFUNDED: // 10
      return `/refunded-tickets/invoice-registry/${bookingId}`;

    case TICKET_REISSUE_REQUEST: // 11
      return `/reissue-requests/invoice-registry/${bookingId}`;

    case TICKET_REISSUED: // 12
      return `reissued-tickets/invoice-registry/${bookingId}`;

    case TICKET_REFUND_REQUEST_FORWARDED: // 13
      return `/pending-manual-refund/invoice-registry/${bookingId}`;

    default:
      return '/';
  }
};


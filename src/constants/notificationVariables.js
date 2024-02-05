import {
  FaEnvelopeOpenText,
  FaExclamationTriangle,
  FaPlane,
  FaTicketAlt
} from 'react-icons/fa';

export const FAILED_AUTO_TICKET = 100;
export const TICKET_MODERATION = 101;
export const GROUPFARE_INQUIRY_REGISTRATION = 500;
export const GREETINGS_INQUIRY_REGISTRATION = 600;

export const ERROR_NOTIFICATION_TYPES = [FAILED_AUTO_TICKET];

export const STATUS_ICONS = {
  [GROUPFARE_INQUIRY_REGISTRATION]: FaPlane,
  [GREETINGS_INQUIRY_REGISTRATION]: FaEnvelopeOpenText,
  [TICKET_MODERATION]: FaTicketAlt,
  [FAILED_AUTO_TICKET]: FaExclamationTriangle
};

export const STATUS_COLOR_CLASS = {
  [GROUPFARE_INQUIRY_REGISTRATION]: 'success',
  [GREETINGS_INQUIRY_REGISTRATION]: 'success',
  [TICKET_MODERATION]: 'success',
  [FAILED_AUTO_TICKET]: 'danger'
};

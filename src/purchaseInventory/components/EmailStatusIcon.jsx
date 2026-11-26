// --- third-party packages ---
import {
  MdErrorOutline,
  MdMailOutline,
  MdMarkEmailRead,
  MdWarningAmber
} from 'react-icons/md';

/**
 * Backend `emailStatus` of an RFQ / PO e-mail (E-mail ReSend guide, 2026-11-25):
 * 0 Not Sent (grey), 1 Sent (green), 2 Failed (red, tooltip = lastEmailError),
 * 3 No E-mail Address (amber - the vendor has none in the Supplier master).
 */
export const EMAIL_STATUS = Object.freeze({
  NOT_SENT: 0,
  SENT: 1,
  FAILED: 2,
  NO_EMAIL_ADDRESS: 3
});

const EMAIL_STATUS_VIEW = {
  [EMAIL_STATUS.NOT_SENT]: {
    Icon: MdMailOutline,
    className: 'text-secondary',
    label: 'Not Sent'
  },
  [EMAIL_STATUS.SENT]: {
    Icon: MdMarkEmailRead,
    className: 'text-success',
    label: 'Sent'
  },
  [EMAIL_STATUS.FAILED]: {
    Icon: MdErrorOutline,
    className: 'text-danger',
    label: 'Failed'
  },
  [EMAIL_STATUS.NO_EMAIL_ADDRESS]: {
    Icon: MdWarningAmber,
    className: 'text-warning',
    label: 'No E-mail Address'
  }
};

const EmailStatusIcon = ({ emailStatus, emailStatusName, lastEmailError }) => {
  const view =
    EMAIL_STATUS_VIEW[Number(emailStatus)] ??
    EMAIL_STATUS_VIEW[EMAIL_STATUS.NOT_SENT];
  const name = emailStatusName || view.label;
  // A failed mail explains itself in the tooltip.
  const title =
    Number(emailStatus) === EMAIL_STATUS.FAILED && lastEmailError
      ? `${name}: ${lastEmailError}`
      : name;

  return (
    <span
      className={`d-inline-flex align-items-center gap-1 ${view.className}`}
      title={title}
      data-testid="email-status">
      <view.Icon size={18} aria-hidden="true" />
      <span className="visually-hidden">{title}</span>
    </span>
  );
};

export default EmailStatusIcon;

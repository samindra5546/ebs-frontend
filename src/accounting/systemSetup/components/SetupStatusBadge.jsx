// --- third-party packages ---
import { MdCheck, MdHelpOutline } from 'react-icons/md';

// --- local ---
import { SETUP_STEP_STATUS } from '../setupStatusResolver';
import { metaFor } from './setupStatusMeta';
import styles from './systemSetup.module.css';

export const SetupStatusBadge = ({ status, testId }) => {
  const { label, badgeClass, Icon } = metaFor(status);

  return (
    <span
      className={`odoo-badge ${badgeClass} d-inline-flex align-items-center gap-1`}
      data-testid={testId}
      data-status={status}>
      <Icon aria-hidden="true" />
      {label}
    </span>
  );
};

// The numbered circle used by the stepper, the cards and the table. A tick
// for done, "?" for unverified, otherwise the step number.
export const SetupStepCircle = ({ step, className = '' }) => {
  let content = step.number;
  if (step.status === SETUP_STEP_STATUS.COMPLETE) {
    content = <MdCheck aria-hidden="true" />;
  } else if (step.status === SETUP_STEP_STATUS.UNKNOWN) {
    content = <MdHelpOutline aria-hidden="true" />;
  }

  return (
    <span
      className={`${styles.stepCircle} ${metaFor(step.status).toneClass} ${className}`.trim()}
      aria-hidden="true">
      {content}
    </span>
  );
};

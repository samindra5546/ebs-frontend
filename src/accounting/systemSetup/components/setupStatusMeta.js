// --- third-party packages ---
import {
  MdCheck,
  MdHelpOutline,
  MdHourglassEmpty,
  MdInfoOutline,
  MdPriorityHigh,
  MdSchedule
} from 'react-icons/md';

// --- local ---
import { SETUP_STEP_STATUS } from '../setupStatusResolver';
import styles from './systemSetup.module.css';

// How each status looks. The badge always carries a text label, so status is
// never told by colour alone.
export const STATUS_META = {
  [SETUP_STEP_STATUS.COMPLETE]: {
    label: 'Complete',
    badgeClass: 'odoo-badge--success',
    toneClass: styles.toneComplete,
    cardClass: styles.stepCardComplete,
    Icon: MdCheck
  },
  [SETUP_STEP_STATUS.PENDING]: {
    label: 'Action needed',
    badgeClass: 'odoo-badge--warning',
    toneClass: styles.tonePending,
    cardClass: styles.stepCardPending,
    Icon: MdPriorityHigh
  },
  // A strict gate is shown separately (the "Page blocked" badge), since it can
  // apply to a step whatever its own status.
  [SETUP_STEP_STATUS.BLOCKED]: {
    label: 'Waiting',
    badgeClass: 'odoo-badge--muted',
    toneClass: styles.toneBlocked,
    cardClass: styles.stepCardBlocked,
    Icon: MdSchedule
  },
  [SETUP_STEP_STATUS.UNKNOWN]: {
    label: 'Unverified',
    badgeClass: 'odoo-badge--muted',
    toneClass: styles.toneUnknown,
    cardClass: styles.stepCardUnknown,
    Icon: MdHelpOutline
  },
  [SETUP_STEP_STATUS.LOADING]: {
    label: 'Checking…',
    badgeClass: 'odoo-badge--muted',
    toneClass: styles.toneLoading,
    cardClass: styles.stepCardLoading,
    Icon: MdHourglassEmpty
  }
};

export const metaFor = (status) =>
  STATUS_META[status] ?? STATUS_META[SETUP_STEP_STATUS.UNKNOWN];

// An OPTIONAL step that is not set up is information, not a to-do: muted,
// never the warning orange "Action needed" a required step gets.
const OPTIONAL_NOT_SET_UP = {
  label: 'Not set up',
  badgeClass: 'odoo-badge--muted',
  toneClass: styles.toneBlocked,
  cardClass: styles.stepCardBlocked,
  Icon: MdInfoOutline
};

/** Like `metaFor`, but aware of `step.required`. */
export const metaForStep = (step) =>
  !step?.required && step?.status === SETUP_STEP_STATUS.PENDING
    ? OPTIONAL_NOT_SET_UP
    : metaFor(step?.status);

/** DOM id of a step's card/row - the stepper scrolls to it. */
export const stepAnchorId = (key) => `setup-step-${key}`;

export const formatCheckedAt = (timestamp) =>
  timestamp
    ? new Date(timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    : null;

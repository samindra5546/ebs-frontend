// --- third-party packages ---
import {
  MdCheckCircle,
  MdHelpOutline,
  MdHourglassEmpty,
  MdLabelOff,
  MdSchedule,
  MdScience
} from 'react-icons/md';

// --- local ---
import { STAKEHOLDER_STATUS } from '../releaseModel';

/**
 * How each stakeholder status looks. Always icon + text, so status is never
 * told by colour alone; the Odoo badge variants carry the colour.
 */
export const STATUS_META = {
  [STAKEHOLDER_STATUS.AWAITING_LIVE]: {
    label: 'Awaiting Live',
    badgeClass: 'odoo-badge--warning',
    Icon: MdSchedule,
    description: 'The newest version has passed UAT but is not Live yet.'
  },
  [STAKEHOLDER_STATUS.AWAITING_UAT]: {
    label: 'Awaiting UAT',
    badgeClass: 'odoo-badge--info',
    Icon: MdHourglassEmpty,
    description: 'The newest version has not reached UAT yet.'
  },
  [STAKEHOLDER_STATUS.LIVE_LATEST]: {
    label: 'Live on latest',
    badgeClass: 'odoo-badge--success',
    Icon: MdCheckCircle,
    description: 'Live runs the newest tagged version.'
  },
  [STAKEHOLDER_STATUS.QA_ONLY]: {
    label: 'QA only',
    badgeClass: 'odoo-badge--muted',
    Icon: MdScience,
    description: 'Tagged, but there is no UAT or Live environment for it.'
  },
  [STAKEHOLDER_STATUS.UNTAGGED]: {
    label: 'No release tag',
    badgeClass: 'odoo-badge--muted',
    Icon: MdLabelOff,
    description:
      'UAT/Live are deployed, but no release has been tagged for this stakeholder.'
  },
  [STAKEHOLDER_STATUS.NOT_REPORTED]: {
    label: 'Not reported',
    badgeClass: 'odoo-badge--muted',
    Icon: MdHelpOutline,
    description: 'The server does not report UAT/Live deployments yet.'
  }
};

/** Filter-pill order: what needs a decision first. */
export const STATUS_ORDER = Object.keys(STATUS_META);

const StatusPill = ({ status }) => {
  const meta =
    STATUS_META[status] ?? STATUS_META[STAKEHOLDER_STATUS.NOT_REPORTED];
  const { label, badgeClass, Icon, description } = meta;

  return (
    <span
      className={`odoo-badge ${badgeClass} d-inline-flex align-items-center gap-1`}
      title={description}
      data-status={status}>
      <Icon aria-hidden="true" />
      {label}
    </span>
  );
};

export default StatusPill;

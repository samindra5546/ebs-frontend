// --- third-party packages ---
import {
  MdCheckCircle,
  MdHelpOutline,
  MdLabelOff,
  MdSchedule,
  MdScience
} from 'react-icons/md';

// --- local ---
import { STAKEHOLDER_STATUS } from '../releaseModel';

/**
 * How each stakeholder status looks. Always icon + text, so status is never
 * told by colour alone; the Odoo badge variants carry the colour. Declared in
 * filter-pill order: what needs a decision first.
 */
export const STATUS_META = {
  [STAKEHOLDER_STATUS.AWAITING_LIVE]: {
    label: 'Awaiting Live',
    badgeClass: 'odoo-badge--warning',
    Icon: MdSchedule,
    description: 'The newest version is in UAT but not Live yet.'
  },
  [STAKEHOLDER_STATUS.LIVE_LATEST]: {
    label: 'Live on latest',
    badgeClass: 'odoo-badge--success',
    Icon: MdCheckCircle,
    description: 'Live runs the newest tagged version.'
  },
  [STAKEHOLDER_STATUS.UAT_ONLY]: {
    label: 'UAT only',
    badgeClass: 'odoo-badge--info',
    Icon: MdScience,
    description: 'Tagged in UAT; there is no Live (deployment-prod) branch yet.'
  },
  [STAKEHOLDER_STATUS.UNTAGGED]: {
    label: 'No release tag',
    badgeClass: 'odoo-badge--muted',
    Icon: MdLabelOff,
    description: 'Deployed from its branches, but no release has been tagged.'
  },
  [STAKEHOLDER_STATUS.NOT_REPORTED]: {
    label: 'Not reported',
    badgeClass: 'odoo-badge--muted',
    Icon: MdHelpOutline,
    description: 'The server does not report UAT/Live deployments yet.'
  }
};

export const STATUS_ORDER = Object.keys(STATUS_META);

const StatusPill = ({ status }) => {
  const { label, badgeClass, Icon, description } =
    STATUS_META[status] ?? STATUS_META[STAKEHOLDER_STATUS.NOT_REPORTED];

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

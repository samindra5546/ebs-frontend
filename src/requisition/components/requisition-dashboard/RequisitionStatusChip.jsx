// --- @requisition module ---
import {
  STATUS_NAME_REF,
  STATUS_TONE_REF
} from '@requisition/utils/statusNameCode';

// --- local ---
import styles from './RequisitionStatusChip.module.css';

// The row carries the status NAME ("Sent Back"); find its tile key by name.
const toneForStatusName = (statusName) => {
  const name = String(statusName ?? '')
    .trim()
    .toLowerCase();
  const key = Object.keys(STATUS_NAME_REF).find(
    (statusKey) => STATUS_NAME_REF[statusKey].toLowerCase() === name
  );
  return STATUS_TONE_REF[key] ?? 'neutral';
};

/**
 * A requisition's status in the dashboard list, coloured like its status tile.
 * A button: clicking it opens the approvers list.
 */
export default function RequisitionStatusChip({ statusName, onClick }) {
  const tone = toneForStatusName(statusName);

  return (
    <button
      type="button"
      className={`${styles.chip} ${styles[`chip_${tone}`]}`}
      title="Show approvers"
      onClick={onClick}>
      {statusName ?? 'N/A'}
    </button>
  );
}

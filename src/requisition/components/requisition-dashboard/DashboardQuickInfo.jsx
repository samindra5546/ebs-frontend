// --- third-party packages ---
import React from 'react';
import {
  MdCheckCircle,
  MdNotificationsActive,
  MdOutlineCancel,
  MdOutlineEditNote,
  MdOutlineListAlt,
  MdOutlineSend,
  MdPendingActions,
  MdTaskAlt,
  MdUndo
} from 'react-icons/md';

// --- @requisition module ---
import {
  STATUS_CODE_REF,
  STATUS_NAME_REF
} from '@requisition/utils/statusNameCode';

// --- local ---
import styles from './DashboardQuickInfo.module.css';

export const ALL_STATUS_KEY = 'all';

// Display order of the tiles. `key` is the field in the status-count response
// and the key into STATUS_NAME_REF / STATUS_CODE_REF. Orange marks the two that
// wait on the viewer: approvals pending on them, and requisitions sent back.
const STATUS_TILES = [
  { key: 'pending', icon: MdPendingActions, tone: 'orange' },
  { key: 'notified', icon: MdNotificationsActive, tone: 'blue' },
  { key: 'sendForApproval', icon: MdOutlineSend, tone: 'purple' },
  { key: 'drafted', icon: MdOutlineEditNote, tone: 'neutral' },
  { key: 'approved', icon: MdTaskAlt, tone: 'green' },
  { key: 'sentBack', icon: MdUndo, tone: 'orange' },
  { key: 'rejected', icon: MdOutlineCancel, tone: 'red' },
  { key: ALL_STATUS_KEY, icon: MdOutlineListAlt, tone: 'primary' }
];

/**
 * Status tiles above the requisition list; a click filters the list by that
 * status. `activeKey` is the tile whose filter is applied right now, or null
 * when none is (the Filters panel overrides the tiles).
 */
function DashboardQuickInfo({ statusData, activeKey, onClick }) {
  return (
    <div className={styles.grid} role="group" aria-label="Filter by status">
      {STATUS_TILES.map(({ key, icon: Icon, tone }) => {
        const isActive = key === activeKey;

        return (
          <button
            key={key}
            type="button"
            className={`${styles.tile} ${isActive ? styles.tileActive : ''}`}
            aria-pressed={isActive}
            data-testid={`requisition-status-${key}`}
            onClick={() =>
              onClick({
                key,
                statusCode: STATUS_CODE_REF?.[key],
                statusName: STATUS_NAME_REF?.[key]
              })
            }>
            <span className={styles.tileHead}>
              <span
                className={`${styles.icon} ${styles[`icon_${tone}`]}`}
                aria-hidden="true">
                <Icon />
              </span>
              <span className={styles.count}>{statusData?.[key] ?? '–'}</span>
              {isActive && (
                <MdCheckCircle className={styles.check} aria-hidden="true" />
              )}
            </span>
            <span className={styles.label}>{STATUS_NAME_REF?.[key]}</span>
          </button>
        );
      })}
    </div>
  );
}

export default DashboardQuickInfo;

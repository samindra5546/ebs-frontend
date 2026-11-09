// --- third-party packages ---
import React from 'react';
import {
  MdCheckCircle,
  MdNotificationsActive,
  MdOutlineCancel,
  MdOutlineEditNote,
  MdOutlineSend,
  MdPendingActions,
  MdTaskAlt,
  MdUndo
} from 'react-icons/md';

// --- @requisition module ---
import {
  STATUS_CODE_REF,
  STATUS_NAME_REF,
  STATUS_TONE_REF
} from '@requisition/utils/statusNameCode';

// --- local ---
import styles from './DashboardQuickInfo.module.css';

export const ALL_STATUS_KEY = 'all';

// Two groups, because the tiles answer two different questions (see the
// dashboard's listParams): "For me" lists requisitions the viewer acts on as an
// APPROVER or is NOTIFIED on - other people's requisitions - while "By others"
// lists the ones the viewer CREATED, by where they stand. There is no All tile:
// with no tile picked the list shows everything. `key` is the field in the
// status-count response and the key into STATUS_NAME_REF / STATUS_CODE_REF;
// colours come from STATUS_TONE_REF, which the list's Status chips share.
const STATUS_GROUPS = [
  {
    key: 'review',
    title: 'For your review',
    tiles: [
      { key: 'pendingForMe', icon: MdPendingActions },
      { key: 'notifiedToMe', icon: MdNotificationsActive },
      { key: 'approvedByMe', icon: MdTaskAlt },
      { key: 'rejectedByMe', icon: MdOutlineCancel },
      { key: 'sentBackByMe', icon: MdUndo }
    ]
  },
  {
    key: 'raised',
    title: 'Raised by you',
    tiles: [
      { key: 'sendForApproval', icon: MdOutlineSend },
      { key: 'drafted', icon: MdOutlineEditNote },
      { key: 'approvedByOthers', icon: MdTaskAlt },
      { key: 'rejectedByOthers', icon: MdOutlineCancel },
      { key: 'sentBackByOthers', icon: MdUndo }
    ]
  }
];

/**
 * Status tiles above the requisition list; a click filters the list by that
 * status. `activeKey` is the tile whose filter is applied right now, or null
 * when none is (the Filters panel overrides the tiles).
 *
 * `tileGroup` ('review' | 'raised') shows that group alone - the dashboard
 * passes its mode's group (2026-11-08: Maker -> "Raised by you", Approver ->
 * "For your review"). Left out, both groups show side by side as before.
 */
function DashboardQuickInfo({ statusData, activeKey, onClick, tileGroup }) {
  const groups = tileGroup
    ? STATUS_GROUPS.filter(({ key }) => key === tileGroup)
    : STATUS_GROUPS;

  return (
    <div
      className={`${styles.groups} ${groups.length === 1 ? styles.groupsSingle : ''}`}>
      {groups.map((group) => {
        const titleId = `requisition-status-group-${group.key}`;

        return (
          <section key={group.key} className={styles.group}>
            <h6 id={titleId} className={styles.groupTitle}>
              {group.title}
            </h6>
            <div
              className={`${styles.grid} ${styles[`grid_${group.key}`]}`}
              role="group"
              aria-labelledby={titleId}>
              {group.tiles.map(({ key, icon: Icon }) => {
                const isActive = key === activeKey;
                const tone = STATUS_TONE_REF[key];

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
                      <span className={styles.count}>
                        {statusData?.[key] ?? '–'}
                      </span>
                      {isActive && (
                        <MdCheckCircle
                          className={styles.check}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className={styles.label}>
                      {STATUS_NAME_REF?.[key]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default DashboardQuickInfo;

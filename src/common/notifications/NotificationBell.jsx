// --- third-party packages ---
import { useRef, useState } from 'react';
import { format, formatDistanceToNowStrict, isValid } from 'date-fns';
import { Dropdown } from 'react-bootstrap';
import {
  MdChevronRight,
  MdDone,
  MdDoneAll,
  MdExpandLess,
  MdExpandMore,
  MdNotifications,
  MdNotificationsNone
} from 'react-icons/md';

// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import styles from './NotificationBell.module.css';
import { useNotifications } from './NotificationProvider';
import {
  isHighPriority,
  moduleOf,
  resolveNotificationTarget
} from './notificationTypes';
import { HUB_STATUS } from './useNotificationHub';

const SKELETON_ROWS = [0, 1, 2];

const POPPER_CONFIG = {
  modifiers: [{ name: 'preventOverflow', options: { padding: 8 } }]
};

const toDate = (value) => {
  const date = value ? new Date(value) : null;
  return date && isValid(date) ? date : null;
};

const timeAgo = (value) => {
  const date = toDate(value);
  return date ? formatDistanceToNowStrict(date, { addSuffix: true }) : '';
};

const exactTime = (value) => {
  const date = toDate(value);
  return date ? format(date, 'dd MMM yyyy, hh:mm a') : '';
};

const DetailRow = ({ label, value }) =>
  value ? (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  ) : null;

const NotificationRow = ({
  notification,
  openTarget,
  activeBranchId,
  onOpen,
  onMarkRead
}) => {
  const [expanded, setExpanded] = useState(false);
  const mainRef = useRef(null);
  const moduleInfo = moduleOf(notification);
  const ModuleIcon = moduleInfo.icon;
  const isUnread = !notification.readAt;
  const canOpen = Boolean(openTarget);
  const hasTarget = Boolean(resolveNotificationTarget(notification));
  // The inbox spans every branch, but record pages load for the ACTIVE one.
  const isOtherBranch = Boolean(
    notification.branchId &&
    activeBranchId &&
    String(notification.branchId) !== String(activeBranchId)
  );

  // Opens the screen when there is one the user may open; otherwise the row
  // itself is the details toggle.
  const handleMainClick = () => {
    if (canOpen) {
      onOpen(notification);
      return;
    }
    setExpanded((value) => !value);
    onMarkRead(notification);
  };

  // The tick disappears once the row is read. Hand focus to the row first, or
  // it falls to <body> and Escape (which react-bootstrap only honours from
  // inside the dropdown) stops closing the panel.
  const handleMarkReadClick = () => {
    mainRef.current?.focus();
    onMarkRead(notification);
  };

  return (
    <li
      className={`${styles.item} ${isUnread ? styles.unread : ''}`}
      data-testid="notification-item"
      data-notification-type={notification.type}
      data-unread={isUnread}>
      <button
        ref={mainRef}
        type="button"
        className={styles.main}
        onClick={handleMainClick}
        aria-expanded={canOpen ? undefined : expanded}>
        <span
          className={styles.icon}
          style={{
            '--tone-bg': `var(--tile-tint-${moduleInfo.tone})`,
            '--tone-fg': `var(--tile-icon-${moduleInfo.tone})`
          }}
          aria-hidden="true">
          <ModuleIcon />
        </span>
        <span className={styles.body}>
          <span className={styles.title}>
            {isUnread && <span className="visually-hidden">Unread: </span>}
            {notification.title}
          </span>
          {notification.message && (
            <span
              className={`${styles.message} ${
                expanded ? styles.messageFull : ''
              }`}>
              {notification.message}
            </span>
          )}
          <span className={styles.meta}>
            {isHighPriority(notification) && (
              <>
                <span className={styles.priority}>High priority</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{moduleInfo.label}</span>
            {notification.branchName && (
              <>
                <span aria-hidden="true">·</span>
                <span>{notification.branchName}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <time
              dateTime={notification.createdAt}
              title={exactTime(notification.createdAt)}>
              {timeAgo(notification.createdAt)}
            </time>
          </span>
        </span>
        {canOpen && <MdChevronRight className={styles.go} aria-hidden="true" />}
      </button>

      <div className={styles.actions}>
        {isUnread && (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={handleMarkReadClick}
            aria-label="Mark as read"
            title="Mark as read"
            data-testid="notification-mark-read">
            <MdDone />
          </button>
        )}
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Hide details' : 'Show details'}
          title={expanded ? 'Hide details' : 'Show details'}
          data-testid="notification-details-toggle">
          {expanded ? <MdExpandLess /> : <MdExpandMore />}
        </button>
      </div>

      {expanded && (
        <div className={styles.details} data-testid="notification-details">
          <dl>
            <DetailRow label="Reference" value={notification.referenceCode} />
            <DetailRow label="From" value={notification.actorName} />
            <DetailRow label="Branch" value={notification.branchName} />
            <DetailRow
              label="Received"
              value={exactTime(notification.createdAt)}
            />
          </dl>
          {isOtherBranch && (
            <p className={styles.note} data-testid="notification-other-branch">
              This belongs to {notification.branchName || 'another branch'}.
              Switch to that branch if the record does not open.
            </p>
          )}
          {canOpen ? (
            <button
              type="button"
              className={styles.openBtn}
              onClick={() => onOpen(notification)}
              data-testid="notification-open">
              Open {moduleInfo.label.toLowerCase()} <MdChevronRight />
            </button>
          ) : (
            hasTarget && (
              <p className={styles.note}>
                You do not have access to the screen this notification links to.
              </p>
            )
          )}
        </div>
      )}
    </li>
  );
};

const NotificationBell = () => {
  const notifications = useNotifications();

  if (!notifications?.isAvailable) return null;

  // Switching branch reloads the page, so reading it per render is current.
  const activeBranchId = getActiveBranch()?.branchId;

  const {
    items,
    unreadCount,
    isLoading,
    isError,
    hasMore,
    isLoadingMore,
    isSampleMode,
    hubStatus,
    // In the provider so a summary dialog's "Show notifications" can open it.
    isPanelOpen: show,
    setPanelOpen: setShow,
    refresh,
    loadMore,
    markAsRead,
    markAllAsRead,
    openNotification,
    getOpenTarget
  } = notifications;

  // With the live connection up the list is already current; without it,
  // opening the panel is the moment to catch up.
  const handleToggle = (nextShow) => {
    setShow(nextShow);
    if (nextShow && !isSampleMode && hubStatus !== HUB_STATUS.CONNECTED)
      refresh();
  };

  // Rows only offer this when getOpenTarget() said yes. Close first: the
  // template reminder looks its link up before navigating.
  const handleOpen = (notification) => {
    setShow(false);
    void openNotification(notification);
  };

  const renderContent = () => {
    if (isLoading && !items.length)
      return (
        <ul className={`${styles.list} placeholder-glow`} aria-busy="true">
          {SKELETON_ROWS.map((row) => (
            <li key={row} className={styles.skeleton}>
              <span className={`placeholder ${styles.skeletonIcon}`} />
              <span className={styles.body}>
                <span className="placeholder col-8" />
                <span className="placeholder col-11" />
                <span className="placeholder col-5" />
              </span>
            </li>
          ))}
        </ul>
      );

    if (isError && !items.length)
      return (
        <div className={styles.state} data-testid="notification-error">
          <p>Could not load notifications.</p>
          <button type="button" className={styles.linkBtn} onClick={refresh}>
            Try again
          </button>
        </div>
      );

    if (!items.length)
      return (
        <div className={styles.state} data-testid="notification-empty">
          <MdNotificationsNone
            className={styles.stateIcon}
            aria-hidden="true"
          />
          <p className={styles.stateTitle}>You are all caught up</p>
          <p>Approvals, rejections and reminders will show up here.</p>
        </div>
      );

    return (
      <ul className={styles.list}>
        {items.map((notification) => (
          <NotificationRow
            key={notification.id}
            notification={notification}
            openTarget={getOpenTarget(notification)}
            activeBranchId={activeBranchId}
            onOpen={handleOpen}
            onMarkRead={markAsRead}
          />
        ))}
      </ul>
    );
  };

  return (
    <Dropdown
      as="li"
      className="nav-item dropdown"
      align="end"
      show={show}
      onToggle={handleToggle}
      // Clicks inside (mark as read, details) must not close the panel.
      autoClose="outside">
      <Dropdown.Toggle
        className={`nav-link i-false c-pointer header-nav-toggle ${styles.toggle}`}
        variant=""
        aria-label={
          unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'
        }
        title="Notifications"
        data-testid="nav-notifications">
        {unreadCount ? <MdNotifications /> : <MdNotificationsNone />}
        {unreadCount > 0 && (
          <span
            className={styles.badge}
            aria-hidden="true"
            data-testid="nav-notifications-count">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </Dropdown.Toggle>

      {/* renderOnMount: same first-open Popper fix as ProfileMenu.jsx.
          preventOverflow padding keeps a gutter on phones, where the panel
          is wider than the space left of the bell. */}
      <Dropdown.Menu
        renderOnMount
        popperConfig={POPPER_CONFIG}
        className={`p-0 mt-2 ${styles.panel}`}
        data-testid="notification-panel">
        <div className={styles.header}>
          <div>
            <span className={styles.heading}>Notifications</span>
            {unreadCount > 0 && (
              <span className={styles.count}>{unreadCount} unread</span>
            )}
          </div>
          <button
            type="button"
            className={styles.linkBtn}
            onClick={markAllAsRead}
            // aria-disabled, not disabled: a button that becomes disabled
            // while focused drops focus to <body>, and Escape stops closing
            // the panel. markAllAsRead is already a no-op at 0 unread.
            aria-disabled={!unreadCount}
            data-testid="notification-mark-all-read">
            <MdDoneAll aria-hidden="true" /> Mark all as read
          </button>
        </div>

        {isSampleMode && (
          <div
            className={styles.banner}
            data-testid="notification-sample-banner">
            Sample data (dev only). The notification service is not connected
            yet.
          </div>
        )}
        {!isSampleMode && hubStatus === HUB_STATUS.RECONNECTING && (
          <div className={styles.banner}>
            Live updates paused, reconnecting. The list refreshes when the
            connection is back.
          </div>
        )}

        <div className={styles.scroll}>
          {renderContent()}
          {hasMore && (
            <button
              type="button"
              className={styles.more}
              onClick={loadMore}
              disabled={isLoadingMore}
              data-testid="notification-load-more">
              {isLoadingMore ? 'Loading...' : 'Show older notifications'}
            </button>
          )}
        </div>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationBell;

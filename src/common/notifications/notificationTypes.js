// --- third-party packages ---
import {
  MdAccountBalance,
  MdAssignment,
  MdInfoOutline,
  MdInventory2,
  MdReceiptLong
} from 'react-icons/md';

// --- other modules ---
import { general_list_path } from '@accounting/utilities/pathName';
import { ActionTypeNames } from '@accounting/utils/constants';
import {
  REQUISITION_APPROVAL__ROUTE_PATH,
  REQUISITION_VIEW__ROUTE_PATH
} from '@requisition/utils/routePathName';

// --- local ---
import { DEFAULT_DISPLAY_BY_PRIORITY, PRIORITY } from './notificationConfig';

// `tone` picks the landing-page tile colours (--tile-tint-<tone> /
// --tile-icon-<tone>), which are already themed for light and dark.
export const NOTIFICATION_MODULES = {
  accounting: { label: 'Accounting', icon: MdReceiptLong, tone: 'blue' },
  requisition: { label: 'Requisition', icon: MdAssignment, tone: 'purple' },
  asset: { label: 'Asset', icon: MdInventory2, tone: 'green' },
  reconciliation: {
    label: 'Bank Reconciliation',
    icon: MdAccountBalance,
    tone: 'orange'
  },
  system: { label: 'System', icon: MdInfoOutline, tone: 'red' }
};

// The voucher list reads this once on mount (InvoiceList.jsx); same mechanism
// as the dashboard's UnpostedVoucherAlert. It picks the landing tab/mode and
// does not lock the switcher.
const voucherList = (preset) => ({
  pathname: general_list_path,
  state: { voucherListPreset: preset }
});

const withId = (base) => (n) =>
  n?.referenceId ? { pathname: `${base}/${n.referenceId}` } : null;

/**
 * type -> { module, target(notification) -> { pathname, state? } | null }.
 *
 * The backend sends a TYPE plus the record it is about (referenceId), never a
 * frontend URL: routes are this app's to change, and a URL baked into rows
 * already sitting in the database would break on the first rename. Adding a
 * notification = one entry here + the backend starts sending the type.
 *
 * A type missing here still shows in the bell (title, message, details); it
 * just has nothing to open.
 */
export const NOTIFICATION_TYPES = {
  // --- accounting ---
  // Reminder, not an event: a scheduled job counts each branch's unposted
  // vouchers and sends ONE notification per user per branch (same groupKey),
  // updated in place rather than stacked.
  'voucher.unposted_threshold': {
    module: 'accounting',
    target: () => voucherList({ isPosted: false })
  },
  'voucher.approval_requested': {
    module: 'accounting',
    target: () =>
      voucherList({
        isChecker: true,
        isPosted: false,
        status: ActionTypeNames.Pending
      })
  },
  'voucher.rejected': {
    module: 'accounting',
    target: () =>
      voucherList({ isPosted: false, status: ActionTypeNames.Rejected })
  },

  // --- requisition ---
  'requisition.approval_requested': {
    module: 'requisition',
    target: withId(REQUISITION_APPROVAL__ROUTE_PATH)
  },
  'requisition.approved': {
    module: 'requisition',
    target: withId(REQUISITION_VIEW__ROUTE_PATH)
  },
  'requisition.rejected': {
    module: 'requisition',
    target: withId(REQUISITION_VIEW__ROUTE_PATH)
  },
  'requisition.sent_back': {
    module: 'requisition',
    target: withId(REQUISITION_VIEW__ROUTE_PATH)
  },
  'requisition.notified': {
    module: 'requisition',
    target: withId(REQUISITION_VIEW__ROUTE_PATH)
  },

  // --- asset ---
  // Allocation pages carry the row in router state, not the URL, so there is
  // no per-record route to open. The list is the best target; an employee who
  // does not have that menu just sees the details in the bell.
  'asset.assigned': {
    module: 'asset',
    target: () => ({ pathname: '/asset-allocation' })
  },
  'asset.unassigned': {
    module: 'asset',
    target: () => ({ pathname: '/asset-allocation' })
  },

  // --- bank reconciliation ---
  'bank_reconciliation.unresolved_items': {
    module: 'reconciliation',
    target: (n) =>
      n?.referenceId
        ? { pathname: `/bank-run-history/${n.referenceId}/details` }
        : { pathname: '/bank-run-history' }
  }
};

export const moduleOf = (notification) => {
  const key =
    NOTIFICATION_TYPES[notification?.type]?.module ?? notification?.module;
  return NOTIFICATION_MODULES[key] ?? NOTIFICATION_MODULES.system;
};

export const resolveNotificationTarget = (notification) =>
  NOTIFICATION_TYPES[notification?.type]?.target?.(notification) ?? null;

// react-toastify types
export const toastTypeOf = (severity) =>
  ['success', 'warning', 'error'].includes(severity) ? severity : 'info';

export const isHighPriority = (notification) =>
  notification?.priority === PRIORITY.HIGH;

// Which interruptions to show on arrival. The backend's `display` wins; the
// priority table is only for a notification sent without one.
export const resolveDisplay = (notification) => {
  const display = Array.isArray(notification?.display)
    ? notification.display
    : (DEFAULT_DISPLAY_BY_PRIORITY[notification?.priority] ??
      DEFAULT_DISPLAY_BY_PRIORITY[PRIORITY.NORMAL]);
  return {
    toast: display.includes('toast'),
    dialog: display.includes('dialog')
  };
};

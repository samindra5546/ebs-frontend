// --- third-party packages ---
import {
  MdAccountBalance,
  MdAssignment,
  MdInfoOutline,
  MdInventory2,
  MdReceiptLong
} from 'react-icons/md';

// --- other modules ---
import { API } from '@accounting/api/endpoints';
import {
  general_entry_path,
  general_list_path,
  VOUCHER_TEMPLATE
} from '@accounting/utilities/pathName';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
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

/**
 * The backend's `NotificationAreas` enum (docs/notification_hub.md, section 4),
 * number -> name. The payload carries only the number; this mirror is the one
 * place that knows the numbers. If the backend starts sending the name
 * (`areaName`, requested), the adapter uses that and this table is only a
 * fallback. A number missing here still shows in the bell, as "Area <n>".
 */
export const NOTIFICATION_AREA_NAMES = {
  1: 'AdminSignUp',
  2: 'AdminSignIn',
  3: 'AdminForgotPassword',
  4: 'WebsiteSignUp',
  5: 'WebsiteSignIn',
  6: 'WebsiteForgotPassword',
  7: 'UserDefaultPassword',
  8: 'LockDateNotify',
  9: 'AccountingTemplateReminder'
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

const systemType = { module: 'system', priority: PRIORITY.NORMAL };

// The single voucher RESETS the rows and the template when its voucher type
// changes, so a link carrying only `templateId` would load the template and
// lose it on the user's first click. The template list's own "post" action
// passes the voucher type too; this does the same, looking the template up
// on click. Without a type it falls back to the template list.
// A failed lookup (e.g. the template belongs to another branch, or was
// deleted) also lands on the list rather than on a half-loaded voucher.
const templateList = { pathname: `/${VOUCHER_TEMPLATE}` };

const templateInVoucher = (templateId, templateName, voucherCategoryId) => ({
  pathname: general_entry_path,
  search: `?${new URLSearchParams({
    templateId,
    templateName: templateName ?? '',
    voucherCategoryId
  }).toString()}`
});

// `data.voucherCategoryId` (requested in docs/notification-payload-spec.md)
// saves the lookup; without it the template is fetched on click.
const openTemplateInVoucher = async (n) => {
  if (n?.data?.voucherCategoryId) {
    return templateInVoucher(
      n.referenceId,
      n.data.templateName,
      n.data.voucherCategoryId
    );
  }
  try {
    const response = await accountingAxiosInstance.get(
      `${API.GetAccountingTemplate}/${n.referenceId}`
    );
    const template = response?.data?.data;
    if (!template?.voucherCategoryId) return templateList;
    return templateInVoucher(
      n.referenceId,
      template?.templateName,
      template.voucherCategoryId
    );
  } catch {
    return templateList;
  }
};

/**
 * type (the area NAME) -> {
 *   module,
 *   priority  - the default until the backend sends `priority` itself,
 *   target(n) -> { pathname, search?, state? } | null   (sync: decides whether
 *               the row is openable, and is checked against the user's menus),
 *   resolve?(n) -> Promise<same shape>   (optional, run on click, may refine
 *               the target with a lookup; failure falls back to target)
 * }
 *
 * The backend sends WHAT the notification is about (area + referenceId), never
 * a frontend URL: routes are this app's to change, and a URL stored in old
 * inbox rows would break on the first rename. A new kind of notification =
 * the backend adds an area, and one entry here.
 *
 * Entries below the "proposed" line are for areas the backend has not added
 * yet (requested in docs/notifications-backend-contract.md); they are ready
 * for when it does, under these names.
 */
export const NOTIFICATION_TYPES = {
  // --- live today ---
  AccountingTemplateReminder: {
    module: 'accounting',
    priority: PRIORITY.NORMAL,
    target: (n) =>
      n?.referenceId
        ? {
            pathname: general_entry_path,
            search: `?${new URLSearchParams({ templateId: n.referenceId })}`
          }
        : null,
    resolve: openTemplateInVoucher
  },
  LockDateNotify: { module: 'accounting', priority: PRIORITY.NORMAL },
  AdminSignUp: systemType,
  AdminSignIn: systemType,
  AdminForgotPassword: systemType,
  WebsiteSignUp: systemType,
  WebsiteSignIn: systemType,
  WebsiteForgotPassword: systemType,
  UserDefaultPassword: systemType,

  // --- proposed: accounting ---
  // Reminder, not an event: a scheduled job counts each branch's unposted
  // vouchers and sends ONE notification per user per branch, updated in place.
  VoucherUnpostedThreshold: {
    module: 'accounting',
    priority: PRIORITY.NORMAL,
    target: () => voucherList({ isPosted: false })
  },
  VoucherApprovalRequested: {
    module: 'accounting',
    priority: PRIORITY.NORMAL,
    target: () =>
      voucherList({
        isChecker: true,
        isPosted: false,
        status: ActionTypeNames.Pending
      })
  },
  VoucherRejected: {
    module: 'accounting',
    priority: PRIORITY.HIGH,
    target: () =>
      voucherList({ isPosted: false, status: ActionTypeNames.Rejected })
  },

  // --- proposed: requisition ---
  RequisitionApprovalRequested: {
    module: 'requisition',
    priority: PRIORITY.HIGH,
    target: withId(REQUISITION_APPROVAL__ROUTE_PATH)
  },
  RequisitionApproved: {
    module: 'requisition',
    priority: PRIORITY.NORMAL,
    target: withId(REQUISITION_VIEW__ROUTE_PATH)
  },
  RequisitionRejected: {
    module: 'requisition',
    priority: PRIORITY.NORMAL,
    target: withId(REQUISITION_VIEW__ROUTE_PATH)
  },
  RequisitionSentBack: {
    module: 'requisition',
    priority: PRIORITY.HIGH,
    target: withId(REQUISITION_VIEW__ROUTE_PATH)
  },
  RequisitionNotified: {
    module: 'requisition',
    priority: PRIORITY.LOW,
    target: withId(REQUISITION_VIEW__ROUTE_PATH)
  },

  // --- proposed: asset ---
  // Allocation pages carry the row in router state, not the URL, so there is
  // no per-record route to open. The list is the best target; an employee who
  // does not have that menu just sees the details in the bell.
  AssetAssigned: {
    module: 'asset',
    priority: PRIORITY.NORMAL,
    target: () => ({ pathname: '/asset-allocation' })
  },
  AssetUnassigned: {
    module: 'asset',
    priority: PRIORITY.NORMAL,
    target: () => ({ pathname: '/asset-allocation' })
  },

  // --- proposed: bank reconciliation ---
  BankReconciliationUnresolved: {
    module: 'reconciliation',
    priority: PRIORITY.NORMAL,
    target: (n) =>
      n?.referenceId
        ? { pathname: `/bank-run-history/${n.referenceId}/details` }
        : { pathname: '/bank-run-history' }
  }
};

export const typeInfoOf = (type) => NOTIFICATION_TYPES[type] ?? null;

// The backend's `module` wins (the adapter falls back to the type's entry), so
// an area this file does not know yet still shows under the right module.
export const moduleOf = (notification) => {
  const key = notification?.module ?? typeInfoOf(notification?.type)?.module;
  return NOTIFICATION_MODULES[key] ?? NOTIFICATION_MODULES.system;
};

export const resolveNotificationTarget = (notification) =>
  typeInfoOf(notification?.type)?.target?.(notification) ?? null;

export const resolverOf = (notification) =>
  typeInfoOf(notification?.type)?.resolve ?? null;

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

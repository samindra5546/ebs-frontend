export const PURCHASE_ORDER_STATUS = {
  DRAFT: 1,
  SUBMITTED: 2,
  APPROVED: 3,
  REJECTED: 4,
  SENT_TO_VENDOR: 5
};

export const PURCHASE_ORDER_STATUS_LABEL = {
  [PURCHASE_ORDER_STATUS.DRAFT]: 'Draft',
  [PURCHASE_ORDER_STATUS.SUBMITTED]: 'Submitted',
  [PURCHASE_ORDER_STATUS.APPROVED]: 'Approved',
  [PURCHASE_ORDER_STATUS.REJECTED]: 'Rejected',
  [PURCHASE_ORDER_STATUS.SENT_TO_VENDOR]: 'Sent to Vendor'
};

export const PURCHASE_ORDER_STATUS_VARIANT = {
  [PURCHASE_ORDER_STATUS.DRAFT]: 'secondary',
  [PURCHASE_ORDER_STATUS.SUBMITTED]: 'warning',
  [PURCHASE_ORDER_STATUS.APPROVED]: 'success',
  [PURCHASE_ORDER_STATUS.REJECTED]: 'danger',
  [PURCHASE_ORDER_STATUS.SENT_TO_VENDOR]: 'info'
};

const toStatus = (status) => Number(status);

export const isPurchaseOrderDraft = (status) =>
  toStatus(status) === PURCHASE_ORDER_STATUS.DRAFT;

export const isPurchaseOrderEditable = (status) =>
  toStatus(status) === PURCHASE_ORDER_STATUS.DRAFT;

export const isPurchaseOrderSubmitted = (status) =>
  toStatus(status) === PURCHASE_ORDER_STATUS.SUBMITTED;

const STATUS_BY_NAME = {
  draft: PURCHASE_ORDER_STATUS.DRAFT,
  submitted: PURCHASE_ORDER_STATUS.SUBMITTED,
  'pending approval': PURCHASE_ORDER_STATUS.SUBMITTED,
  approved: PURCHASE_ORDER_STATUS.APPROVED,
  rejected: PURCHASE_ORDER_STATUS.REJECTED,
  'sent to vendor': PURCHASE_ORDER_STATUS.SENT_TO_VENDOR
};

export const resolvePurchaseOrderStatus = (status, statusName) =>
  STATUS_BY_NAME[
    String(statusName ?? '')
      .trim()
      .toLowerCase()
  ] ??
  (toStatus(status) || null);

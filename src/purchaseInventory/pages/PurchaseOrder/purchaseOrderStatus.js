export const PURCHASE_ORDER_STATUS = {
  DRAFT: 1,
  SUBMITTED: 2,
  APPROVED: 3,
  REJECTED: 4
};

export const PURCHASE_ORDER_STATUS_LABEL = {
  [PURCHASE_ORDER_STATUS.DRAFT]: 'Draft',
  [PURCHASE_ORDER_STATUS.SUBMITTED]: 'Submitted',
  [PURCHASE_ORDER_STATUS.APPROVED]: 'Approved',
  [PURCHASE_ORDER_STATUS.REJECTED]: 'Rejected'
};

export const PURCHASE_ORDER_STATUS_VARIANT = {
  [PURCHASE_ORDER_STATUS.DRAFT]: 'secondary',
  [PURCHASE_ORDER_STATUS.SUBMITTED]: 'warning',
  [PURCHASE_ORDER_STATUS.APPROVED]: 'success',
  [PURCHASE_ORDER_STATUS.REJECTED]: 'danger'
};

const toStatus = (status) => Number(status);

export const isPurchaseOrderDraft = (status) =>
  toStatus(status) === PURCHASE_ORDER_STATUS.DRAFT;

export const isPurchaseOrderEditable = (status) =>
  [PURCHASE_ORDER_STATUS.DRAFT, PURCHASE_ORDER_STATUS.REJECTED].includes(
    toStatus(status)
  );

export const isPurchaseOrderSubmitted = (status) =>
  toStatus(status) === PURCHASE_ORDER_STATUS.SUBMITTED;

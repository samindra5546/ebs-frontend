export const PURCHASE_ORDER_STATUS = {
  DRAFT: 1,
  PENDING: 2,
  CONFIRMED: 3
};

export const getNextPurchaseOrderStatus = (currentStatus) => {
  if (currentStatus === PURCHASE_ORDER_STATUS.PENDING) {
    return PURCHASE_ORDER_STATUS.CONFIRMED;
  }
  if (currentStatus === PURCHASE_ORDER_STATUS.CONFIRMED) {
    return null;
  }
  return PURCHASE_ORDER_STATUS.PENDING;
};

export const getPurchaseOrderStatusActionTooltip = (currentStatus) => {
  if (currentStatus === PURCHASE_ORDER_STATUS.PENDING) return 'Confirm Order';
  if (currentStatus === PURCHASE_ORDER_STATUS.CONFIRMED) return 'Confirmed';
  return 'Mark as Pending';
};

export const PURCHASE_ORDER_STATUS_LABEL = {
  [PURCHASE_ORDER_STATUS.DRAFT]: 'Draft',
  [PURCHASE_ORDER_STATUS.PENDING]: 'Pending',
  [PURCHASE_ORDER_STATUS.CONFIRMED]: 'Confirmed'
};

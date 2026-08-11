export const PURCHASE_ORDER_STATUS = {
  DRAFT: 1,
  PENDING: 2,
  CONFIRMED: 3
};

// Draft and Pending both action straight to Confirmed - there is no
// intermediate step where a Draft has to pass through Pending first.
export const getNextPurchaseOrderStatus = (currentStatus) => {
  if (currentStatus === PURCHASE_ORDER_STATUS.CONFIRMED) {
    return null;
  }
  return PURCHASE_ORDER_STATUS.CONFIRMED;
};

export const getPurchaseOrderStatusActionTooltip = (currentStatus) => {
  if (currentStatus === PURCHASE_ORDER_STATUS.CONFIRMED) return 'Confirmed';
  return 'Confirm Order';
};

export const PURCHASE_ORDER_STATUS_LABEL = {
  [PURCHASE_ORDER_STATUS.DRAFT]: 'Draft',
  [PURCHASE_ORDER_STATUS.PENDING]: 'Pending',
  [PURCHASE_ORDER_STATUS.CONFIRMED]: 'Confirmed'
};

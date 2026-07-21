const ApiPrefix = 'api';

export const API = {
  //User dropdown
  GetDropdownForUsers: `${ApiPrefix}/User/DropdownForUsers`, // get

  //Purchase Order
  PURCHASE_ORDER_LIST: `${ApiPrefix}/LocalPurchaseOrder/GetAll`,
  PURCHASE_ORDER_DEL: `${ApiPrefix}/LocalPurchaseOrder/Delete`
};


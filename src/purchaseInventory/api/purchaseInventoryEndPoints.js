const ApiPrefix = 'api';

export const API = {
  //User dropdown
  GetDropdownForUsers: `${ApiPrefix}/User/DropdownForUsers`, // get

  //Purchase Order
  PURCHASE_ORDER_LIST: `${ApiPrefix}/LocalPurchaseOrder/GetAll`,
  PURCHASE_ORDER_DEL: `${ApiPrefix}/LocalPurchaseOrder/Delete`,
  // Warehouse
  ADD_WAREHOUSE: `${ApiPrefix}/Warehouse/Add`, // post
  UPDATE_WAREHOUSE: `${ApiPrefix}/Warehouse/Update`, // put
  DEL_WAREHOUSE: `${ApiPrefix}/Warehouse/Delete`, // delete/{id}
  GET_WAREHOUSE: `${ApiPrefix}/Warehouse/Get`, // get/{id}
  LIST_WAREHOUSE: `${ApiPrefix}/Warehouse/GetAll`, // get
  DROPDOWN_WAREHOUSE: `${ApiPrefix}/Warehouse/Dropdown`, // get
  TYPE_DROPDOWN_WAREHOUSE: `${ApiPrefix}/Warehouse/TypeDropdown`, // get
  STATUS_DROPDOWN_WAREHOUSE: `${ApiPrefix}/Warehouse/StatusDropdown`, // get

  // Unit of Measurement (UoM)
  ADD_UOM: `${ApiPrefix}/UoM/Add`, // post
  UPDATE_UOM: `${ApiPrefix}/UoM/Update`, // put
  DEL_UOM: `${ApiPrefix}/UoM/Delete`, // delete/{id}
  GET_UOM: `${ApiPrefix}/UoM/Get`, // get/{id}
  LIST_UOM: `${ApiPrefix}/UoM/GetAll`, // get
  DROPDOWN_UOM: `${ApiPrefix}/UoM/Dropdown` // get
};


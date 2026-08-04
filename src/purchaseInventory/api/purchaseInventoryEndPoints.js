const ApiPrefix = 'api';

export const API = {
  //Product Category
  ADD_PRODUCT_CATEGORY: `${ApiPrefix}/ProductCategory/Add`,
  UPDATE_PRODUCT_CATEGORY: `${ApiPrefix}/ProductCategory/Update`,
  DEL_PRODUCT_CATEGORY: `${ApiPrefix}/ProductCategory/Delete`,
  GET_PRODUCT_CATEGORY: `${ApiPrefix}/ProductCategory/Get`,
  PRODUCT_CATEGORY_DROPDOWN: `${ApiPrefix}/ProductCategory/Dropdown`,
  PRODUCT_CATEGORY_PATH_DROPDOWN: `${ApiPrefix}/ProductCategory/PathDropdown`,
  PRODUCT_CATEGORY_TREE: `${ApiPrefix}/ProductCategory/Tree`,
  COSTING_METHOD_DROPDOWN: `${ApiPrefix}/ProductCategory/CostingMethodDropdown`,
  INVENTORY_VALUATION_METHOD_DROPDOWN: `${ApiPrefix}/ProductCategory/InventoryValuationMethodDropdown`,

  //Product
  ADD_PRODUCT: `${ApiPrefix}/Product/Add`,
  UPDATE_PRODUCT: `${ApiPrefix}/Product/Update`,
  DEL_PRODUCT: `${ApiPrefix}/Product/Delete`,
  LIST_PRODUCT: `${ApiPrefix}/Product/GetAll`,
  // NOTE: not in the endpoint list given for this feature — assumed by
  // convention (every other module here has a Get-by-id for edit
  // hydration, e.g. GET_WAREHOUSE/GET_UOM/GET_PRODUCT_CATEGORY). Confirm
  // with backend.
  GET_PRODUCT: `${ApiPrefix}/Product/Get`,
  PRODUCT_DROPDOWN: `${ApiPrefix}/Product/ProductDropdown`,

  //Purchase Order
  PURCHASE_ORDER_ADD: `${ApiPrefix}/LocalPurchaseOrder/Add`,
  PURCHASE_ORDER_UPDATE: `${ApiPrefix}/LocalPurchaseOrder/Update`,
  PURCHASE_ORDER_LIST: `${ApiPrefix}/LocalPurchaseOrder/GetAll`,
  PURCHASE_ORDER_GET: `${ApiPrefix}/LocalPurchaseOrder/Get`,
  PURCHASE_ORDER_GET_FOR_PRINT: `${ApiPrefix}/LocalPurchaseOrder/GetForPrint`,
  PURCHASE_ORDER_DEL: `${ApiPrefix}/LocalPurchaseOrder/Delete`,
  PURCHASE_ORDER_CHANGE_STATUS: `${ApiPrefix}/LocalPurchaseOrder/ChangeStatus`,

  // Warehouse
  ADD_WAREHOUSE: `${ApiPrefix}/Warehouse/Add`,
  UPDATE_WAREHOUSE: `${ApiPrefix}/Warehouse/Update`,
  DEL_WAREHOUSE: `${ApiPrefix}/Warehouse/Delete`,
  GET_WAREHOUSE: `${ApiPrefix}/Warehouse/Get`,
  LIST_WAREHOUSE: `${ApiPrefix}/Warehouse/GetAll`,
  DROPDOWN_WAREHOUSE: `${ApiPrefix}/Warehouse/Dropdown`,
  TYPE_DROPDOWN_WAREHOUSE: `${ApiPrefix}/Warehouse/TypeDropdown`,
  STATUS_DROPDOWN_WAREHOUSE: `${ApiPrefix}/Warehouse/StatusDropdown`,

  // Unit of Measurement (UoM)
  ADD_UOM: `${ApiPrefix}/UoM/Add`,
  UPDATE_UOM: `${ApiPrefix}/UoM/Update`,
  DEL_UOM: `${ApiPrefix}/UoM/Delete`,
  GET_UOM: `${ApiPrefix}/UoM/Get`,
  LIST_UOM: `${ApiPrefix}/UoM/GetAll`,
  DROPDOWN_UOM: `${ApiPrefix}/UoM/Dropdown`,

  // Warehouse Location
  ADD_WAREHOUSE_LOCATION: `${ApiPrefix}/WarehouseLocation/Add`,
  UPDATE_WAREHOUSE_LOCATION: `${ApiPrefix}/WarehouseLocation/Update`,
  DEL_WAREHOUSE_LOCATION: `${ApiPrefix}/WarehouseLocation/Delete`,
  GET_WAREHOUSE_LOCATION: `${ApiPrefix}/WarehouseLocation/Get`,
  LIST_WAREHOUSE_LOCATION: `${ApiPrefix}/WarehouseLocation/GetAll`,
  DROPDOWN_WAREHOUSE_LOCATION: `${ApiPrefix}/WarehouseLocation/Dropdown`,
  STATUS_DROPDOWN_WAREHOUSE_LOCATION: `${ApiPrefix}/WarehouseLocation/StatusDropdown`,

  // Stock Report
  STOCK_REPORT_SUMMARY: `${ApiPrefix}/StockReport/Summary`,

  // Purchase Common Dropdowns
  DROPDOWN_PLACE_OF_DELIVERY: `${ApiPrefix}/PurchaseCommonDropdown/PlaceOfDeliveryDropdown`,
  DROPDOWN_DELIVERY_MODE: `${ApiPrefix}/PurchaseCommonDropdown/DeliveryModeDropdown`,
  DROPDOWN_PARTIAL_DELIVERY: `${ApiPrefix}/PurchaseCommonDropdown/PartialDeliveryDropdown`,
  DROPDOWN_PAYMENT_MODE: `${ApiPrefix}/PurchaseCommonDropdown/PaymentModeDropdown`,
  DROPDOWN_TRANSPORT_COST: `${ApiPrefix}/PurchaseCommonDropdown/TransportCostDropdown`,
  DROPDOWN_VAT_STATUS: `${ApiPrefix}/PurchaseCommonDropdown/VatStatusDropdown`,
  DROPDOWN_AIT_STATUS: `${ApiPrefix}/PurchaseCommonDropdown/AitStatusDropdown`
};

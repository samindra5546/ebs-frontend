const PURCHASE_INVENTORY = 'Purchase & Inventory';
const PURCHASE = 'Purchase';
const CREATE = 'Create';
const UPDATE = 'Update';
const VIEW = 'Details';

export const BREADCRUMB_TEXT = {
  // Warehouse Setup
  warehouseManagement: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Warehouse',
    LIST: 'Warehouse List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: VIEW
  },

  // Unit of Measurement
  uomManagement: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Unit of Measurement',
    LIST: 'Unit of Measurement List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: VIEW
  },

  // Warehouse Location
  warehouseLocationManagement: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Warehouse Location',
    LIST: 'Warehouse Location List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: VIEW
  },

  // Product Category
  productCategoryManagement: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Product Category',
    LIST: 'Product Category List',
    CREATE: CREATE,
    UPDATE: UPDATE
  },

  // Product
  productManagement: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Product',
    LIST: 'Product List',
    CREATE: CREATE,
    UPDATE: UPDATE
  },

  //Purchase Order
  purchaseOrder: {
    MOTHER_MENU: PURCHASE,
    ACTIVE_MENU: 'Purchase Order',
    LIST: 'Purchase Order List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: VIEW
  },

  // RFQ
  rfq: {
    MOTHER_MENU: PURCHASE,
    ACTIVE_MENU: 'RFQ',
    LIST: 'RFQ List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: VIEW
  },

  // Quotation
  quotation: {
    MOTHER_MENU: PURCHASE,
    ACTIVE_MENU: 'Quotation',
    LIST: 'Quotation List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: VIEW
  },

  // Comparative Statement
  comparativeStatement: {
    MOTHER_MENU: PURCHASE,
    ACTIVE_MENU: 'Comparative Statement',
    LIST: 'Comparative Statement',
    PREPARE: 'Prepare CS',
    VIEW: VIEW
  },

  // Stock Requisition
  stockRequisition: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Stock Requisition',
    LIST: 'Stock Requisition List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: VIEW
  },

  // GRN (Goods Received Note)
  grn: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'GRN',
    LIST: 'GRN List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: VIEW
  },

  // Stock Issue
  stockIssue: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Stock Issue',
    LIST: 'Stock Issue List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: 'View'
  },

  // Purchase Order Summary Report
  purchaseOrderSummaryReport: {
    MOTHER_MENU: PURCHASE,
    ACTIVE_MENU: 'Purchase Order Summary Report',
    LIST: 'Purchase Order Summary'
  },

  // PO vs GRN Report
  poVsGrnReport: {
    MOTHER_MENU: PURCHASE,
    ACTIVE_MENU: 'PO vs GRN Report',
    LIST: 'PO vs GRN'
  },

  // Stock Wise Value Summary Report
  stockSummaryReport: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Stock Report',
    LIST: 'Stock Report',
    HISTORY: 'History'
  },

  warehouseWiseStockReport: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Warehouse Wise Stock',
    LIST: 'Warehouse Wise Stock'
  },

  // Stock Adjustment
  stockAdjustment: {
    MOTHER_MENU: PURCHASE_INVENTORY,
    ACTIVE_MENU: 'Stock Adjustment',
    LIST: 'Stock Adjustment List',
    CREATE: CREATE,
    UPDATE: UPDATE,
    VIEW: VIEW
  }
};

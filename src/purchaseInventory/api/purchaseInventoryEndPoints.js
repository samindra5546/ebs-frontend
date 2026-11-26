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
  GET_PRODUCT: `${ApiPrefix}/Product/Get`,
  PRODUCT_DROPDOWN: `${ApiPrefix}/Product/ProductDropdown`,
  // Server-side search ({ id, productName, sku, description }, paged) - the
  // requisition detail rows' product picker (useProductSearch). Served on the
  // accounting base URL like the rest of this module.
  // GET ?Keyword=(1-100 chars)&PageNumber=(>=1)&PageSize=(1-50)
  PRODUCT_SEARCH: `${ApiPrefix}/Product/Search`,

  //Purchase Order
  PURCHASE_ORDER_ADD: `${ApiPrefix}/LocalPurchaseOrder/Add`,
  PURCHASE_ORDER_UPDATE: `${ApiPrefix}/LocalPurchaseOrder/Update`,
  PURCHASE_ORDER_LIST: `${ApiPrefix}/LocalPurchaseOrder/GetAll`,
  PURCHASE_ORDER_GET: `${ApiPrefix}/LocalPurchaseOrder/Get`,
  PURCHASE_ORDER_GET_FOR_PRINT: `${ApiPrefix}/LocalPurchaseOrder/GetForPrint`,
  PURCHASE_ORDER_DEL: `${ApiPrefix}/LocalPurchaseOrder/Delete`,
  PURCHASE_ORDER_CHANGE_STATUS: `${ApiPrefix}/LocalPurchaseOrder/ChangeStatus`,
  PURCHASE_ORDER_CS_DROPDOWN: `${ApiPrefix}/LocalPurchaseOrder/CsDropdown`,
  PURCHASE_ORDER_PREFILL_FROM_CS: `${ApiPrefix}/LocalPurchaseOrder/PrefillFromCs`,
  PURCHASE_ORDER_SEND_EMAIL: `${ApiPrefix}/LocalPurchaseOrder/SendEmail`,
  UPLOAD_PURCHASE_ORDER_ATTACHMENTS: `${ApiPrefix}/LocalPurchaseOrder/UploadAttachments`,
  DOWNLOAD_PURCHASE_ORDER_ATTACHMENT: `${ApiPrefix}/LocalPurchaseOrder/DownloadAttachment`,
  DELETE_PURCHASE_ORDER_ATTACHMENT: `${ApiPrefix}/LocalPurchaseOrder/DeleteAttachment`,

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
  // Locations (bins) for ONE warehouse — the warehouseId is appended.
  DROPDOWN_WAREHOUSE_LOCATION: `${ApiPrefix}/WarehouseLocation/Dropdown`,
  STATUS_DROPDOWN_WAREHOUSE_LOCATION: `${ApiPrefix}/WarehouseLocation/StatusDropdown`,

  // Stock Report
  STOCK_REPORT_SUMMARY: `${ApiPrefix}/StockReport/Summary`,
  // Not paginated: one tree of categories > sub categories > products.
  // Stock moves of one product (ProductId), paged: PageNumber / PageSize.
  STOCK_REPORT_MOVES_HISTORY: `${ApiPrefix}/StockReport/MovesHistory`,
  // Stock Report filter dropdowns.
  STOCK_REPORT_LOCATION_DD: `${ApiPrefix}/StockReport/LocationDropdown`,
  STOCK_REPORT_CATEGORY_DD: `${ApiPrefix}/StockReport/CategoryDropdown`,
  // ?categoryId=
  STOCK_REPORT_SUB_CATEGORY_DD: `${ApiPrefix}/StockReport/SubCategoryDropdown`,
  // ?categoryId=&subCategoryId=
  STOCK_REPORT_PRODUCT_DD: `${ApiPrefix}/StockReport/ProductDropdown`,
  STOCK_REPORT_STOCK_STATUS_DD: `${ApiPrefix}/StockReport/StockStatusDropdown`,
  STOCK_REPORT_MOVEMENT_DD: `${ApiPrefix}/StockReport/MovementDropdown`,
  STOCK_REPORT_ITEM_TYPE_DD: `${ApiPrefix}/StockReport/ItemTypeDropdown`,
  STOCK_REPORT_CATEGORY_WISE: `${ApiPrefix}/StockReport/CategoryWiseStock`,
  STOCK_REPORT_WAREHOUSE_WISE: `${ApiPrefix}/StockReport/WarehouseWiseStock`,

  // Purchase Reports — both return a flat array, no pagination envelope.
  PURCHASE_ORDER_SUMMARY_REPORT: `${ApiPrefix}/PurchaseReport/PurchaseOrderSummary`,
  PO_VS_GRN_REPORT: `${ApiPrefix}/PurchaseReport/PoVsGrn`,

  // Purchase Common Dropdowns
  DROPDOWN_PLACE_OF_DELIVERY: `${ApiPrefix}/PurchaseCommonDropdown/PlaceOfDeliveryDropdown`,
  DROPDOWN_DELIVERY_MODE: `${ApiPrefix}/PurchaseCommonDropdown/DeliveryModeDropdown`,
  DROPDOWN_PARTIAL_DELIVERY: `${ApiPrefix}/PurchaseCommonDropdown/PartialDeliveryDropdown`,
  DROPDOWN_PAYMENT_MODE: `${ApiPrefix}/PurchaseCommonDropdown/PaymentModeDropdown`,
  DROPDOWN_DELIVERY_CHARGE: `${ApiPrefix}/PurchaseCommonDropdown/DeliveryChargeDropdown`,
  DROPDOWN_TRANSPORT_COST: `${ApiPrefix}/PurchaseCommonDropdown/TransportCostDropdown`,
  DROPDOWN_VAT_STATUS: `${ApiPrefix}/PurchaseCommonDropdown/VatStatusDropdown`,
  DROPDOWN_AIT_STATUS: `${ApiPrefix}/PurchaseCommonDropdown/AitStatusDropdown`,
  DROPDOWN_RFQ_STATUS: `${ApiPrefix}/PurchaseCommonDropdown/RfqStatusDropdown`,
  DROPDOWN_LPO_STATUS: `${ApiPrefix}/PurchaseCommonDropdown/LpoStatusDropdown`,

  //Stock Requisition
  LIST_STOCK_REQUISITION: `${ApiPrefix}/MaterialRequisition/GetAll`,
  ADD_STOCK_REQUISITION: `${ApiPrefix}/MaterialRequisition/Add`,
  UPDATE_STOCK_REQUISITION: `${ApiPrefix}/MaterialRequisition/Update`,
  GET_STOCK_REQUISITION: `${ApiPrefix}/MaterialRequisition/Get`,
  DEL_STOCK_REQUISITION: `${ApiPrefix}/MaterialRequisition/Delete`,
  PRIORITY_DROPDOWN_STOCK_REQUISITION: `${ApiPrefix}/MaterialRequisition/PriorityDropdown`,
  STATUS_DROPDOWN_STOCK_REQUISITION: `${ApiPrefix}/MaterialRequisition/StatusDropdown`,
  SUBMIT_STOCK_REQUISITION: `${ApiPrefix}/MaterialRequisition/Submit`,

  //RFQ
  LIST_RFQ: `${ApiPrefix}/Rfq/GetAll`,
  ADD_RFQ: `${ApiPrefix}/Rfq/Add`,
  DEL_RFQ: `${ApiPrefix}/Rfq/Delete`,
  UPDATE_RFQ: `${ApiPrefix}/Rfq/Update`,
  // The RFQ id is appended: ResendEmail/{id}. No supplierId = every vendor
  // whose mail is not sent yet.
  RESEND_EMAIL_RFQ: `${ApiPrefix}/Rfq/ResendEmail`,
  // Assumed to follow this module's `<Entity>/Get/{id}` convention - confirm.
  GET_RFQ: `${ApiPrefix}/Rfq/Get`,
  // The RFQ id is appended: UploadAttachments/{id}.
  // The attachmentId is appended: DownloadAttachment/{attachmentId}.
  DOWNLOAD_RFQ_ATTACHMENT: `${ApiPrefix}/Rfq/DownloadAttachment`,
  // The attachmentId is appended: DeleteAttachment/{attachmentId}.
  DELETE_RFQ_ATTACHMENT: `${ApiPrefix}/Rfq/DeleteAttachment`,
  UPLOAD_RFQ_ATTACHMENTS: `${ApiPrefix}/Rfq/UploadAttachments`,

  //Comparative Statement
  LIST_COMPARATIVE_STATEMENT: `${ApiPrefix}/ComparativeStatement/GetAll`,
  // The RFQ id is appended: GetComparison/{rfqId}.
  GET_COMPARISON: `${ApiPrefix}/ComparativeStatement/GetComparison`,
  ADD_COMPARATIVE_STATEMENT: `${ApiPrefix}/ComparativeStatement/Add`,
  UPDATE_COMPARATIVE_STATEMENT: `${ApiPrefix}/ComparativeStatement/Update`,
  // The CS id is appended: Get/{id} and SendPo/{id}.
  GET_COMPARATIVE_STATEMENT: `${ApiPrefix}/ComparativeStatement/Get`,
  // ASSUMED (no sample yet): the CS attachment id is appended.
  DOWNLOAD_COMPARATIVE_STATEMENT_ATTACHMENT: `${ApiPrefix}/ComparativeStatement/DownloadAttachment`,
  SEND_PO_COMPARATIVE_STATEMENT: `${ApiPrefix}/ComparativeStatement/SendPo`,
  // The CS id is appended: ChangeStatus/{id}.
  CHANGE_STATUS_COMPARATIVE_STATEMENT: `${ApiPrefix}/ComparativeStatement/ChangeStatus`,
  PENDING_COMPARATIVE_STATEMENT: `${ApiPrefix}/ComparativeStatement/GetPending`,

  //Quotation
  LIST_QUOTATION: `${ApiPrefix}/Quotation/GetAll`,
  // The quotation id is appended: UploadAttachments/{id}.
  UPLOAD_QUOTATION_ATTACHMENTS: `${ApiPrefix}/Quotation/UploadAttachments`,
  // The attachmentId is appended to each of these two.
  DOWNLOAD_QUOTATION_ATTACHMENT: `${ApiPrefix}/Quotation/DownloadAttachment`,
  DELETE_QUOTATION_ATTACHMENT: `${ApiPrefix}/Quotation/DeleteAttachment`,
  QUOTATION_STATUS_COUNT: `${ApiPrefix}/Quotation/StatusCount`,
  // The quotation id is appended: Get/{id}.
  UPDATE_QUOTATION: `${ApiPrefix}/Quotation/Update`,
  GET_QUOTATION: `${ApiPrefix}/Quotation/Get`,

  //GRN
  // Previous list API, replaced by GoodsReceiptNote/GetAll.
  // LIST_GRN: `${ApiPrefix}/MaterialReceiveRequisition/GetAll`,
  LIST_GRN: `${ApiPrefix}/GoodsReceiptNote/GetAll`,
  // ADD_GRN: `${ApiPrefix}/MaterialReceiveRequisition/Add`,
  ADD_GRN: `${ApiPrefix}/GoodsReceiptNote/Add`,
  // UPDATE_GRN: `${ApiPrefix}/MaterialReceiveRequisition/Update`,
  // GET_GRN: `${ApiPrefix}/MaterialReceiveRequisition/Get`,
  UPDATE_GRN: `${ApiPrefix}/GoodsReceiptNote/Update`,
  GET_GRN: `${ApiPrefix}/GoodsReceiptNote/Get`,
  // DEL_GRN: `${ApiPrefix}/MaterialReceiveRequisition/Delete`,
  // The GRN id is appended: Delete/{id}.
  DEL_GRN: `${ApiPrefix}/GoodsReceiptNote/Delete`,
  // VENDOR_DROPDOWN_GRN: `${ApiPrefix}/MaterialReceiveRequisition/VendorDropdown`,
  // LPO_DROPDOWN_GRN: `${ApiPrefix}/MaterialReceiveRequisition/LpoDropdown`,
  VENDOR_DROPDOWN_GRN: `${ApiPrefix}/GoodsReceiptNote/VendorDropdown`,
  LPO_DROPDOWN_GRN: `${ApiPrefix}/GoodsReceiptNote/LpoDropdown`,
  QA_BY_DROPDOWN_GRN: `${ApiPrefix}/GoodsReceiptNote/QaByDropdown`,
  // STATUS_DROPDOWN_GRN: `${ApiPrefix}/MaterialReceiveRequisition/StatusDropdown`,
  STATUS_DROPDOWN_GRN: `${ApiPrefix}/GoodsReceiptNote/StatusDropdown`,
  POST_GRN: `${ApiPrefix}/MaterialReceiveRequisition/Post`,
  // Seeds the GRN header + item rows from an LPO — the lpoId is appended.
  // PREFILL_FROM_LPO_GRN: `${ApiPrefix}/MaterialReceiveRequisition/PrefillFromLpo`,
  PREFILL_FROM_LPO_GRN: `${ApiPrefix}/GoodsReceiptNote/PrefillFromLpo`,
  // The GRN id / attachmentId is appended to each of these.
  UPLOAD_GRN_ATTACHMENTS: `${ApiPrefix}/GoodsReceiptNote/UploadAttachments`,
  DOWNLOAD_GRN_ATTACHMENT: `${ApiPrefix}/GoodsReceiptNote/DownloadAttachment`,
  DELETE_GRN_ATTACHMENT: `${ApiPrefix}/GoodsReceiptNote/DeleteAttachment`,

  //Stock Issue
  // Replaced by the two tab lists below (Pending / Issued).
  // LIST_STOCK_ISSUE: `${ApiPrefix}/StockIssue/GetAll`,
  PENDING_STOCK_REQUISITIONS_STOCK_ISSUE: `${ApiPrefix}/StockIssue/PendingStockRequisitions`,
  // The requisitionId is appended: StockRequisitionDetails/{requisitionId}.
  STOCK_REQUISITION_DETAILS_STOCK_ISSUE: `${ApiPrefix}/StockIssue/StockRequisitionDetails`,
  ISSUED_STOCK_ISSUES_STOCK_ISSUE: `${ApiPrefix}/StockIssue/IssuedStockIssues`,
  ADD_STOCK_ISSUE: `${ApiPrefix}/StockIssue/Add`,
  // The attachmentId is appended: DownloadAttachment/{attachmentId}.
  DOWNLOAD_STOCK_ISSUE_ATTACHMENT: `${ApiPrefix}/StockIssue/DownloadAttachment`,
  UPDATE_STOCK_ISSUE: `${ApiPrefix}/StockIssue/Update`,
  GET_STOCK_ISSUE: `${ApiPrefix}/StockIssue/Get`,
  DEL_STOCK_ISSUE: `${ApiPrefix}/StockIssue/Delete`,
  MR_DROPDOWN_STOCK_ISSUE: `${ApiPrefix}/StockIssue/MrDropdown`,
  STATUS_DROPDOWN_STOCK_ISSUE: `${ApiPrefix}/StockIssue/StatusDropdown`,
  ISSUE_STOCK_ISSUE: `${ApiPrefix}/StockIssue/Issue`,
  // Seeds the issue header + item rows from an MR — the mrId is appended.
  PREFILL_FROM_MR_STOCK_ISSUE: `${ApiPrefix}/StockIssue/PrefillFromMr`,

  //Stock Adjustment
  LIST_STOCK_ADJUSTMENT: `${ApiPrefix}/StockAdjustment/GetAll`,
  ADD_STOCK_ADJUSTMENT: `${ApiPrefix}/StockAdjustment/Add`,
  UPDATE_STOCK_ADJUSTMENT: `${ApiPrefix}/StockAdjustment/Update`,
  GET_STOCK_ADJUSTMENT: `${ApiPrefix}/StockAdjustment/Get`,
  DEL_STOCK_ADJUSTMENT: `${ApiPrefix}/StockAdjustment/Delete`,
  ADJUSTMENT_TYPE_DROPDOWN_STOCK_ADJUSTMENT: `${ApiPrefix}/StockAdjustment/AdjustmentTypeDropdown`,
  // Draft -> Posted.
  POST_STOCK_ADJUSTMENT: `${ApiPrefix}/StockAdjustment/Post`
};

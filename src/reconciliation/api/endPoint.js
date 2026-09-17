const ApiPrefix = 'api';

/**
 * Reconciliation service endpoints.
 *
 * One shared `API` object per module, prefixed `api`, matching the asset
 * module's `api/endPoint.js`. Add per entity in the
 * ADD_ / _LIST(GetAll) / UPDATE_ / DEL_ / DROPDOWN_ grouping.
 *
 * Paths below are the conventional shape for this codebase and are NOT yet
 * confirmed against the reconciliation backend - check them before wiring a
 * screen to one.
 */
export const API = {
  //-------------------------------- Statement Upload --------------------------------
  // The suppliers reconciliation can be run for. Each row carries the flags
  // that shape the form: `requiresBspFile`, `isPnrWise`.
  SUPPORTED_SUPPLIERS: `${ApiPrefix}/StatementUpload/SupportedSuppliers`,
  // Multipart: the form fields plus the GDS file and, when the supplier
  // requires one, the BSP file.
  UPLOAD_STATEMENT: `${ApiPrefix}/StatementUpload/upload`,
  // Paginated list of what has already been uploaded. Query params are
  // PascalCase: SupplierCode, IssueDateFrom, IssueDateTo, Status, PageNumber,
  // PageSize.
  STATEMENT_UPLOAD_LIST: `${ApiPrefix}/StatementUpload/GetAll`,

  //-------------------------------- OTA Reconciliation --------------------------------
  OTA_RECONCILIATION_LIST: `${ApiPrefix}/OtaReconciliation/GetAll`,
  OTA_RECONCILIATION_GET: `${ApiPrefix}/OtaReconciliation/Get`,
  ADD_OTA_RECONCILIATION: `${ApiPrefix}/OtaReconciliation/Add`,
  UPDATE_OTA_RECONCILIATION: `${ApiPrefix}/OtaReconciliation/Update`,
  DEL_OTA_RECONCILIATION: `${ApiPrefix}/OtaReconciliation/Delete`,
  DROPDOWN_OTA_RECONCILIATION: `${ApiPrefix}/OtaReconciliation/Dropdown`
};

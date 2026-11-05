const ApiPrefix = 'api';

/**
 * Revenue service endpoints.
 *
 * One shared `API` object per module, prefixed `api`, matching the asset and
 * reconciliation modules' `api/endPoint.js`.
 *
 * Every path added here must come from the service's own Swagger or a real
 * response, not be inferred. An invented route reads exactly like a confirmed
 * one at the call site, which is how a screen ends up wired to an endpoint
 * that does not exist.
 */
export const API = {
  //-------------------------------- Revenue Import File --------------------------------
  // Every imported file, paged: send `PageNumber` and `PageSize`. The response
  // is `{ totalRecords, currentPageNumber, pageSize, totalPages, hasNextPage,
  // hasPreviousPage, data: [{ id, fileName, statusMessage, uploadDate, status,
  // type }] }`.
  IMPORT_FILE_LIST: `${ApiPrefix}/RevenueImportFile/GetAll`,
  // The kinds of file that can be imported: `{ data: [{ id, name }] }`, e.g.
  // CAPPING / SALES / FLOWN. NOTE `id` starts at 0 - never test it for truth.
  EXCEL_TYPES: `${ApiPrefix}/RevenueImportFile/GetExcelTypes`,
  // Multipart POST. One form field per type, named `<type>Files` in camelCase
  // (`cappingFiles`, `salesFiles`, `flownFiles`); a field may repeat for
  // several files. Answers `{ statusCode, message, data: [{ fileName, type,
  // statusCode, message, data }] }` - ONE ENTRY PER FILE, each with its own
  // statusCode, so a 2xx overall does not mean every file was accepted.
  UPLOAD_FILES: `${ApiPrefix}/RevenueImportFile/Upload`,
  // Multipart POST with `?fileId=<excel type id>` and the workbook in the
  // `formFile` field. Asked BEFORE an upload, once per file: answers `{
  // statusCode, message, data: { fileTypeId, isMapped, message } }`, and the
  // upload is only sent when every file is `isMapped`. (The query param and
  // field names are assumed to match GetColumnHeader's.)
  MAPPING_STATUS: `${ApiPrefix}/RevenueImportFile/GetMappingStatus`,
  // Multipart POST with `?fileId=<excel type id>` and the workbook in the
  // `formFile` field (matched only, not imported). Answers the column-matching
  // payload the accounting data upload uses: `{ isMapped, systemHeaders,
  // uploadedHeaders, headerMatches, columnMappings }`.
  COLUMN_HEADER: `${ApiPrefix}/RevenueImportFile/GetColumnHeader`,
  // POST `{ fileTypeId, columnMappings: [{ userUploadColumnHeader,
  // userUploadColumnName, systemColumnHeader }] }`.
  COLUMN_MAPPING_SAVE: `${ApiPrefix}/RevenueImportFile/columnMappingOrderSave`,

  //-------------------------------- Process Revenue Data --------------------------------
  // Scheduler-style: processes the imported capping and sales-statement data in
  // one call and answers `{ statusCode, message, data: { capping: { statusCode,
  // message, data: { batchCode, documentNumber } }, salesStatement: {
  // statusCode, message, data: [{ transactionType, batchCode, documentNumber }]
  // } } }`. Can take a while, so the caller shows a running state.
  PROCESS_ALL: `${ApiPrefix}/ProcessRevenueData/ProcessAll`,
  // Log of every process run, paged: send `PageNumber` and `PageSize`. The
  // response is `{ totalRecords, currentPageNumber, pageSize, totalPages,
  // hasNextPage, hasPreviousPage, data: [{ id, processDate, type, status,
  // batchCode, failedMessage }] }`.
  PROCESS_LOGS: `${ApiPrefix}/ProcessRevenueData/GetProcessLogs`,

  //-------------------------------- GL Text Mapping --------------------------------
  // CRUD on `/api/GlTextMapping`: GET (list), POST, and `/{id}` for GET / PUT /
  // DELETE. Body for POST / PUT: `{ glText, chartOfAccountId }`. The id goes in
  // the URL for update and delete (see usePut's `useIdInUrl`).
  GL_TEXT_MAPPING: `${ApiPrefix}/GlTextMapping`,
  // Chart-of-account options: `{ data: [{ id, name }] }`, `name` already reads
  // "Account Name (Account Number)".
  GL_TEXT_MAPPING_COA_DD: `${ApiPrefix}/GlTextMapping/chart-of-account-dropdown`,

  //-------------------------------- File --------------------------------
  // Private file download: send the stored file's `key` as a query param
  // (e.g. a failed import's `importResult.errorFileKey`). Needs the Bearer
  // token, so it is pulled as a blob through the axios instance, never linked
  // to directly.
  DOWNLOAD_FILE: `${ApiPrefix}/File/Download`
};

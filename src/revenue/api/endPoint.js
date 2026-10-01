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
  // Every imported file, newest data last. Not paginated: the response is
  // `{ statusCode, message, data: [{ id, fileName, statusMessage, uploadDate,
  // status, type }] }`.
  IMPORT_FILE_LIST: `${ApiPrefix}/RevenueImportFile/GetAll`
};

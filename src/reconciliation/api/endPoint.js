const ApiPrefix = 'api';

/**
 * Reconciliation service endpoints.
 *
 * One shared `API` object per module, prefixed `api`, matching the asset
 * module's `api/endPoint.js`.
 *
 * Every path below is taken from the service's own Swagger or a real response,
 * not inferred. Keep it that way: an invented route reads exactly like a
 * confirmed one at the call site, which is how a screen ends up wired to an
 * endpoint that does not exist.
 */
export const API = {
  //-------------------------------- Statement Upload --------------------------------
  // The suppliers reconciliation can be run for. Each row carries the flags
  // that shape the form: `requiresBspFile`, `isPnrWise`.
  SUPPORTED_SUPPLIERS: `${ApiPrefix}/StatementUpload/SupportedSuppliers`,
  // Multipart: the form fields plus the GDS file and, when the supplier
  // requires one, the BSP file.
  UPLOAD_STATEMENT: `${ApiPrefix}/StatementUpload/upload`,
  // Paginated list of what has already been uploaded. Query params, camelCase
  // (ASP.NET Core binds case-insensitively): supplierCode, issueDateFrom,
  // issueDateTo, status, pageNumber, pageSize.
  STATEMENT_UPLOAD_LIST: `${ApiPrefix}/StatementUpload/GetAll`,
  // All three take the upload's id as a PATH segment, appended by the caller.
  // `Get/{id}` returns { header, lines } - the lines carry their own paging
  // envelope, so pageNumber/pageSize go on as query params alongside.
  STATEMENT_UPLOAD_GET: `${ApiPrefix}/StatementUpload/Get`,
  // `Download/{id}` streams the stored file, `Cancel/{id}` withdraws it.
  DOWNLOAD_STATEMENT: `${ApiPrefix}/StatementUpload/Download`,
  CANCEL_STATEMENT: `${ApiPrefix}/StatementUpload/Cancel`,

  //-------------------------------- Reconciliation Run --------------------------------
  // Previous reconciliation runs. Query params, camelCase (ASP.NET Core binds
  // case-insensitively): supplierCode, issueDateFrom, issueDateTo, status,
  // pageNumber, pageSize. `status` accepts 1-5 per Swagger - see
  // ENUM_RUN_STATUSES for what they mean.
  RECONCILIATION_RUN_LIST: `${ApiPrefix}/ReconciliationRun/GetAll`,
  // One run, by id as a PATH segment appended by the caller: `Get/{id}`.
  RECONCILIATION_RUN_GET: `${ApiPrefix}/ReconciliationRun/Get`,
  RECONCILIATION_RUN: `${ApiPrefix}/ReconciliationRun/Run`,

  //-------------------------------- Reconciliation Enums --------------------------------
  /**
   * `ReconciliationEnum/*` - the lookup lists behind the raw ints this
   * module's responses carry. All GET, no parameters.
   *
   * Three of them map onto fields already on screen as bare numbers:
   *   ENUM_UPLOAD_STATUSES  -> StatementUpload header `status`, and the
   *                            `Status` query param on GetAll (which is why
   *                            SupplierUploaded's Status filter is still
   *                            hidden - see STATEMENT_STATUS_OPTIONS)
   *   ENUM_LINE_TYPES       -> a statement line's `lineType`
   *   ENUM_TICKET_STATUSES  -> a statement line's `ticketStatus`
   *
   * The rest have no consumer yet; they are here so the surface is recorded
   * in one place rather than discovered again per screen.
   */
  ENUM_BUCKETS: `${ApiPrefix}/ReconciliationEnum/Buckets`,
  ENUM_MISSING_TYPES: `${ApiPrefix}/ReconciliationEnum/MissingTypes`,
  ENUM_MATCH_TYPES: `${ApiPrefix}/ReconciliationEnum/MatchTypes`,
  ENUM_LINE_TYPES: `${ApiPrefix}/ReconciliationEnum/LineTypes`,
  ENUM_TICKET_STATUSES: `${ApiPrefix}/ReconciliationEnum/TicketStatuses`,
  ENUM_RUN_STATUSES: `${ApiPrefix}/ReconciliationEnum/RunStatuses`,
  ENUM_UPLOAD_STATUSES: `${ApiPrefix}/ReconciliationEnum/UploadStatuses`,
  ENUM_FILE_PARTS: `${ApiPrefix}/ReconciliationEnum/FileParts`,
  ENUM_PORTAL_EVENT_TYPES: `${ApiPrefix}/ReconciliationEnum/PortalEventTypes`,

  //-------------------------------- Bank Reconciliation Settings --------------------------------
  // GET and PUT on the same path. GET returns { glLookupMonthsBackward,
  // glLookupMonthsForward, isUsingDefaults, lastChangedDate }; PUT takes ONLY
  // the two month counts - Swagger's MatchingSettingsDto is
  // `additionalProperties: false`, with backward 0-60 and forward 1-60.
  BANK_RECON_SETTING_MATCHING: `${ApiPrefix}/BankReconciliationSetting/Matching`,

  //-------------------------------- Bank Reconciliation Enums --------------------------------
  /**
   * `BankReconciliationEnum/*` - lookup lists for the Bank Reconciliation
   * screen. All GET, no parameters.
   *
   * A separate controller from `ReconciliationEnum/*` above: `Buckets` and
   * `RunStatuses` exist under both, as separate endpoints that need not return
   * the same values, so the keys carry a `BANK_RECON_` prefix rather than
   * reusing ENUM_BUCKETS / ENUM_RUN_STATUSES.
   *
   * No consumer yet - recorded ahead of the Bank Reconciliation page.
   */
  BANK_RECON_ENUM_FILE_KINDS: `${ApiPrefix}/BankReconciliationEnum/FileKinds`,
  BANK_RECON_ENUM_BUCKETS: `${ApiPrefix}/BankReconciliationEnum/Buckets`,
  BANK_RECON_ENUM_RUN_STATUSES: `${ApiPrefix}/BankReconciliationEnum/RunStatuses`,
  BANK_RECON_ENUM_MISMATCH_REASONS: `${ApiPrefix}/BankReconciliationEnum/MismatchReasons`,
  BANK_RECON_ENUM_MATCH_ORIGINS: `${ApiPrefix}/BankReconciliationEnum/MatchOrigins`,
  BANK_RECON_ENUM_DIRECTIONS: `${ApiPrefix}/BankReconciliationEnum/Directions`,
  BANK_RECON_ENUM_CARRIED_ITEM_SIDES: `${ApiPrefix}/BankReconciliationEnum/CarriedItemSides`,
  BANK_RECON_ENUM_CARRIED_ITEM_TYPES: `${ApiPrefix}/BankReconciliationEnum/CarriedItemTypes`,
  BANK_RECON_ENUM_ACTIONS: `${ApiPrefix}/BankReconciliationEnum/Actions`

  // NOTE: there is no `OtaReconciliation/*` controller. The OTA Reconciliation
  // SCREEN is served by `StatementUpload/*` above, and previous runs by
  // `ReconciliationRun/*` - a placeholder block guessing at Add/Update/Delete
  // routes under that name was removed rather than left to mislead.
};

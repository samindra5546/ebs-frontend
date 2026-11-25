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

  //-------------------------------- Bank Reconciliation Lookup --------------------------------
  // The bank accounts reconciliation can run for. GET, no params. Each row:
  // bankAccountId, bankAccountNo, bankAccountName, bankId, bankName,
  // bankShortName, chartofAccountId/No/Name, isReconGL, reconGLFor.
  // `bankShortName` is what the upload sends as `bankCode`.
  BANK_RECON_LOOKUP_BANK_ACCOUNTS: `${ApiPrefix}/BankReconciliationLookup/BankAccounts`,
  // The accounts a voucher can be posted against, for CreateVoucher /
  // CreateVouchers. GET ?bankAccountId= (REQUIRED - 400 without it), optional
  // &search=. Rows: { chartOfAccountId, accountNo, accName, isReconGL,
  // reconGLFor }; the run's own bank GL is not among them. A recon GL also
  // needs a sub ledger (`subGlId`), listed by reconGLFor (2026-10-10).
  BANK_RECON_LOOKUP_SETTLEMENT_ACCOUNTS: `${ApiPrefix}/BankReconciliationLookup/SettlementAccounts`,
  // The GL lines carrying a reference, offered as suggestions on the voucher
  // step of a rectified "one bank line, several GL entries" line (user,
  // 2026-11-24). GET ?lineId=<run line id>&reference=<the line's reference>.
  // Swagger declares no response body - the row fields are read defensively
  // in use-gl-lines-by-reference.hook.js (toGlLineSuggestion).
  BANK_RECON_LOOKUP_GL_LINES_BY_REFERENCE: `${ApiPrefix}/BankReconciliationLookup/GlLinesByReference`,

  //-------------------------------- Bank Statement Upload --------------------------------
  // ⚠ The four fields go in the QUERY STRING, not the multipart body: Swagger
  // declares bankCode, statementDateFrom, statementDateTo (required) and
  // bankAccountId as `in: query`, and the body schema holds `file` alone.
  BANK_STATEMENT_UPLOAD: `${ApiPrefix}/BankStatementUpload/Upload`,
  // Paginated. Query params (case-insensitive binding): bankCode,
  // bankAccountId, from, to, search, pageNumber, pageSize.
  BANK_STATEMENT_UPLOAD_LIST: `${ApiPrefix}/BankStatementUpload/GetAll`,
  // One upload's imported lines. Query params: bankStatementUploadId
  // (required), search, pageNumber, pageSize. There is no `Get/{id}` for the
  // upload header itself.
  BANK_STATEMENT_UPLOAD_LINES: `${ApiPrefix}/BankStatementUpload/Lines`,
  // `Download/{id}` streams the stored file - id appended by the caller.
  BANK_STATEMENT_DOWNLOAD: `${ApiPrefix}/BankStatementUpload/Download`,
  // POST JSON - exactly { bankStatementUploadId, reason }: Swagger's
  // CancelUploadRequestDto is `additionalProperties: false`, both required,
  // reason 1-1000 chars. It DELETES the upload (user, 2026-10-12) - the
  // list's Delete action; the reason is mandatory on screen. GetAll rows say
  // whether it is allowed: `canCancel`, `cancelBlockedReason` (set while a
  // run - `runId` - uses the statement), plus `isReconciled`.
  BANK_STATEMENT_UPLOAD_CANCEL: `${ApiPrefix}/BankStatementUpload/Cancel`,

  //-------------------------------- Bank Statement Format --------------------------------
  // How each bank's statement file is read: which sheet / rows hold the
  // header and data, and which header names map to date, debit, credit, etc.
  // Paginated. Query params (case-insensitive binding): search (string),
  // isActive (boolean), pageNumber, pageSize (both required).
  BANK_STATEMENT_FORMAT_LIST: `${ApiPrefix}/BankStatementFormat/GetAll`,
  // One format: `BankStatementFormat/Get/{id}` - the id is a PATH segment,
  // appended by the caller (was `BankStatementFormat/{id}` until 2026-10-27).
  BANK_STATEMENT_FORMAT_GET: `${ApiPrefix}/BankStatementFormat/Get`,
  // POST JSON - Swagger's BankStatementFormatRequestDto,
  // `additionalProperties: false`; `id` null creates, set updates (user,
  // 2026-10-26: create and update share this one endpoint). Row numbers are
  // 1-based - `headerRowNumber` / `dataStartRowNumber`, 1-5001 (renamed from
  // the 0-based *RowIndex) - and `sheetIndex` 0-based, 0-50.
  BANK_STATEMENT_FORMAT_SAVE: `${ApiPrefix}/BankStatementFormat/Save`,
  // POST multipart - the sample statement as `file` (required) - with every
  // format field except id / isActive as a QUERY param. The backend reads the
  // file with those settings; the screen offers Save only after it passes.
  // Swagger documents no response schema - the shape (canRead, columns[],
  // headerRow, topRows, totals, sampleLines, failures, warnings) is recorded
  // from a real answer in pages/BankStatementFormat/formatPreview.js. A
  // refusal can come back as a 200 carrying `failures`.
  BANK_STATEMENT_FORMAT_PREVIEW: `${ApiPrefix}/BankStatementFormat/Preview`,

  //-------------------------------- Bank Reconciliation Run --------------------------------
  // Previous bank runs. Query params: bankAccountId, status (1-5, see
  // BANK_RECON_ENUM_RUN_STATUSES), from, to, search, pageNumber, pageSize.
  BANK_RECON_RUN_LIST: `${ApiPrefix}/BankReconciliationRun/GetAll`,
  // One run: `BankReconciliationRun/Get/{runId}` - the id is a PATH segment,
  // appended by the caller (was `BankReconciliationRun/{runId}` until
  // 2026-10-27).
  BANK_RECON_RUN_GET: `${ApiPrefix}/BankReconciliationRun/Get`,
  // A run's activity log: `BankReconciliationRun/Logs/{runId}`, and one
  // line's `.../Logs/{runId}?runLineId={lineId}` (user, 2026-10-15) - the id
  // appended by useBankRunLogs (was `BankReconciliationRun/{runId}/Logs` until
  // 2026-10-27). GET; Swagger documents no response schema - both answer
  // `data: [{ id, bankReconciliationRunId, bankReconciliationRunLineId,
  // action (Actions enum), actorUserId, actorRole, occurredAt, detail }]`
  // (user's sample, 2026-10-15).
  BANK_RECON_RUN_LOGS: `${ApiPrefix}/BankReconciliationRun/Logs`,
  // POST JSON - exactly { bankAccountId, bankStatementUploadId, periodFrom,
  // periodTo }: Swagger's BankReconciliationRunRequestDto is
  // `additionalProperties: false`, the first two required. The 200 has no
  // documented schema.
  BANK_RECON_RUN_START: `${ApiPrefix}/BankReconciliationRun/Start`,
  // One run's lines. Query params: runId (required), bucket (1-5, see
  // BANK_RECON_ENUM_BUCKETS), isResolved, search, pageNumber, pageSize. Leave
  // `bucket` off for EVERY bucket's lines - that is the run's Summary tab.
  // (`BankReconciliationRun/Summary` is deprecated - 2026-10-05 - and has no
  // constant here, so nothing new can reach for it.)
  BANK_RECON_RUN_LINES: `${ApiPrefix}/BankReconciliationRun/Lines`,
  // Open/closed items carried between periods, per bank account. Query
  // params: bankAccountId, side, itemType, isClosed, search, pageNumber,
  // pageSize. A run line's `carriedItemId` points at one of these rows, whose
  // `itemType` (BANK_RECON_ENUM_CARRIED_ITEM_TYPES: 1 Outstanding, 2 Deposit
  // in Transit) is what names an open item.
  BANK_RECON_RUN_CARRIED_ITEMS: `${ApiPrefix}/BankReconciliationRun/CarriedItems`,
  // POST JSON - exactly { runId, ids (min 1) } (Swagger's
  // BankReconciliationRunLineByIdsDto, `additionalProperties: false`): some
  // of a run's lines by id. A READ sent as a POST - for a findings line's
  // `possibleMatchLineIds` in the match modal (useRunLinesByIds,
  // 2026-10-12). Answer not documented; read as `Lines` rows.
  BANK_RECON_RUN_LINES_BY_IDS: `${ApiPrefix}/BankReconciliationRun/LinesByIds`,
  // POST JSON - exactly { runId, reason }: Swagger's CancelRunRequestDto is
  // `additionalProperties: false`, both required, reason 1-1000 chars (and
  // mandatory on screen - user, 2026-10-12). Swagger does not say which
  // statuses may be cancelled or what the run becomes (RunStatuses has no
  // Cancelled member), so the screen leaves the run once it succeeds and a
  // refusal shows the backend's reason.
  BANK_RECON_RUN_CANCEL: `${ApiPrefix}/BankReconciliationRun/Cancel`,
  // The approval workflow (user, 2026-10-15) - all three POST exactly
  // { runId, reason? } (Swagger's RunWorkflowRequestDto, `additionalProperties:
  // false`, reason nullable, max 1000):
  //   Submit   - Draft -> Pending Approval, the preparer's (`canSubmit`);
  //   Approve  - Pending Approval -> Completed, final (`canApprove`);
  //   SendBack - Pending Approval -> back to the preparer (`canSendBack`).
  // Reject / Reopen are gone from Swagger.
  BANK_RECON_RUN_SUBMIT: `${ApiPrefix}/BankReconciliationRun/Submit`,
  BANK_RECON_RUN_APPROVE: `${ApiPrefix}/BankReconciliationRun/Approve`,
  BANK_RECON_RUN_SEND_BACK: `${ApiPrefix}/BankReconciliationRun/SendBack`,

  //-------------------------------- Bank Reconciliation Resolution --------------------------------
  // Resolving a Mismatched line - one endpoint per kind of mismatch (see
  // RESOLUTION_BY_REASON in Utils/bankReconLines.js). All POST JSON, every DTO
  // `additionalProperties: false`; reason/remark max 1000 chars.
  // { runLineId, runLineGlId, reverseOthers, reason, remark } - pick one of
  // several equally good GL candidates.
  BANK_RECON_RESOLVE_CHOOSE_GL: `${ApiPrefix}/BankReconciliationResolution/ChooseGlEntry`,
  // { runLineId, reason, transNo } - reason REQUIRED (minLength 1). transNo =
  // the GL entry to reverse, picked by the user (user, 2026-11-24: without it
  // a reference shared by several entries is refused - "there is no single
  // entry to reverse"). Not yet in dev swagger's RectifyRequestDto then.
  BANK_RECON_RESOLVE_RECTIFY: `${ApiPrefix}/BankReconciliationResolution/Rectify`,
  // "One bank line, several GL entries" ONLY (user, 2026-11-25) - one request,
  // the backend chains it: reverses every voucher in rectifyTransMasterId and
  // posts a voucher against chartOfAccountId. RectifyAndCreateRequestDto
  // (additionalProperties false): { runLineId, rectifyTransMasterId: uuid[]
  // (minItems 1), chartOfAccountId, reason?, remark? } - no subGlId.
  BANK_RECON_RESOLVE_RECTIFY_AND_CREATE: `${ApiPrefix}/BankReconciliationResolution/RectifyAndCreate`,
  // { runLineId, remark } - accept a group of lines that belong together.
  BANK_RECON_RESOLVE_ACCEPT_GROUP: `${ApiPrefix}/BankReconciliationResolution/AcceptGroup`,
  // { runLineId, chartOfAccountId, subGlId?, remark, differenceOnly } - one
  // line; chartOfAccountId is a settlement account the user picks
  // (BANK_RECON_LOOKUP_SETTLEMENT_ACCOUNTS), subGlId its sub ledger when it is
  // a recon GL (Utils/resolveForm.js settlementAccountPayload).
  // Answers with the line's `createdVoucherNo`, shown to the user to copy.
  // Backend answer (2026-10-07): a "one bank line, several GL entries" line
  // whose totals differ posts ONLY THE GAP (13,537 vs 13,000 -> 537), so it is
  // always sent with `differenceOnly: true`, which states that in the request.
  // It is step 1 of 2: the user then decides to AcceptGroup the same line
  // (user, 2026-10-07 - a separate click, never sent automatically).
  // The plural CreateVouchers below has no such flag, so it is never used for
  // a Mismatched line's gap.
  BANK_RECON_RESOLVE_CREATE_VOUCHER: `${ApiPrefix}/BankReconciliationResolution/CreateVoucher`,
  // { runLineIds (min 1), chartOfAccountId, subGlId?, remark? } - vouchers
  // for bank-side findings (a statement line with no GL entry): one line from
  // its row button, or several picked with the checkboxes. chartOfAccountId
  // (+ subGlId) as for CreateVoucher. Answers PER LINE: data[] of { runLineId,
  // created, createdVoucherId, createdVoucherNo, reference, amount, message }.
  BANK_RECON_RESOLVE_CREATE_VOUCHERS: `${ApiPrefix}/BankReconciliationResolution/CreateVouchers`,
  // { runLineId, remark? } - a bank-side finding whose GL entry is still to
  // be posted. Seen on run d22010e7 (2026-10-08): the line moves to the
  // Awaiting GL Entry bucket (5), isResolved true, resolvedAction 6 (Marked
  // awaiting GL entry), and gets a `carriedItemId` - it is carried forward.
  BANK_RECON_RESOLVE_MARK_AWAITING: `${ApiPrefix}/BankReconciliationResolution/MarkAwaiting`,
  // { runLineIds (min 1), remark? } - MarkAwaiting for several bank-side
  // findings at once, the lines ticked with the checkboxes (user,
  // 2026-10-12). Swagger's ResolveLinesRequestDto, `additionalProperties:
  // false`, remark max 1000 and nullable. Its answer is not documented.
  BANK_RECON_RESOLVE_MARK_AWAITING_BULK: `${ApiPrefix}/BankReconciliationResolution/MarkAwaitingBulk`,
  // { runLineId, remark? } - a GL-side finding (a GL entry the statement has
  // not shown yet) that the user expects on next month's statement. Restored
  // 2026-10-12 (user) - it was commented out 2026-10-10 as deprecated.
  BANK_RECON_RESOLVE_MARK_OPEN_ITEM: `${ApiPrefix}/BankReconciliationResolution/MarkOpenItem`,
  // { runLineIds (min 1), remark? } - MarkOpenItem for several GL-side
  // findings ticked with the checkboxes (user, 2026-10-12). Same
  // ResolveLinesRequestDto as MarkAwaitingBulk; its answer is not documented.
  BANK_RECON_RESOLVE_MARK_OPEN_ITEM_BULK: `${ApiPrefix}/BankReconciliationResolution/MarkOpenItemBulk`,
  // POST JSON - exactly { bankRunLineIds (min 1), glRunLineIds?,
  // carriedItemIds?, remark } (Swagger's MatchFindingsRequestDto,
  // `additionalProperties: false`; remark REQUIRED, 1-1000). Matches findings
  // across the two sides (user, 2026-10-13; several bank lines 2026-10-17):
  // one or more bank-side lines with one or more GL-side lines, picked
  // from a line's `possibleMatchLineIds` - from either findings tab. The
  // answer is not documented; read like the other resolves (`message`,
  // refusals in `data.failures`). Replaced the assumed `ManualMatch`
  // (2026-10-12), which never existed.
  BANK_RECON_RESOLVE_MATCH_FINDINGS: `${ApiPrefix}/BankReconciliationResolution/MatchFindings`,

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
   * Consumers: FileKinds (Bank Uploaded's `detectedFileKind` column) and
   * RunStatuses (Bank Run History's Status filter and column).
   */
  BANK_RECON_ENUM_FILE_KINDS: `${ApiPrefix}/BankReconciliationEnum/FileKinds`,
  BANK_RECON_ENUM_BUCKETS: `${ApiPrefix}/BankReconciliationEnum/Buckets`,
  BANK_RECON_ENUM_RUN_STATUSES: `${ApiPrefix}/BankReconciliationEnum/RunStatuses`,
  BANK_RECON_ENUM_MISMATCH_REASONS: `${ApiPrefix}/BankReconciliationEnum/MismatchReasons`,
  BANK_RECON_ENUM_MATCH_ORIGINS: `${ApiPrefix}/BankReconciliationEnum/MatchOrigins`,
  BANK_RECON_ENUM_DIRECTIONS: `${ApiPrefix}/BankReconciliationEnum/Directions`,
  BANK_RECON_ENUM_CARRIED_ITEM_SIDES: `${ApiPrefix}/BankReconciliationEnum/CarriedItemSides`,
  BANK_RECON_ENUM_CARRIED_ITEM_TYPES: `${ApiPrefix}/BankReconciliationEnum/CarriedItemTypes`,
  BANK_RECON_ENUM_ACTIONS: `${ApiPrefix}/BankReconciliationEnum/Actions`,

  //-------------------------------- Top-up Reconciliation --------------------------------
  TOPUP_BANK_MFS_FORMAT_LIST: `${ApiPrefix}/BankMfsFormat/GetAll`,
  TOPUP_BANK_MFS_FORMAT_GET: `${ApiPrefix}/BankMfsFormat/Get`,
  TOPUP_BANK_MFS_FORMAT_SAVE: `${ApiPrefix}/BankMfsFormat/Save`,
  TOPUP_BANK_MFS_FORMAT_PREVIEW: `${ApiPrefix}/BankMfsFormat/Preview`,
  TOPUP_LIST_FORMAT_FIELDS: `${ApiPrefix}/ReconciliationFormat/Fields`,
  TOPUP_LIST_FORMAT_LIST: `${ApiPrefix}/ReconciliationFormat/GetAll`,
  TOPUP_LIST_FORMAT_GET: `${ApiPrefix}/ReconciliationFormat/Get`,
  TOPUP_LIST_FORMAT_SAVE: `${ApiPrefix}/ReconciliationFormat/Save`,
  TOPUP_LIST_FORMAT_PREVIEW: `${ApiPrefix}/ReconciliationFormat/Preview`,
  TOPUP_SETTING_GET: `${ApiPrefix}/TopUpReconciliationSetting/Get`,
  TOPUP_SETTING_SAVE: `${ApiPrefix}/TopUpReconciliationSetting/Save`,
  TOPUP_UPLOAD: `${ApiPrefix}/TopUpReconciliation/Upload`,
  TOPUP_RUN_LIST: `${ApiPrefix}/TopUpReconciliation/GetAll`,
  TOPUP_RUN_GET: `${ApiPrefix}/TopUpReconciliation/Get`,
  TOPUP_RUN_TOPUP_LINES: `${ApiPrefix}/TopUpReconciliation/TopUpLines`,
  TOPUP_RUN_BANK_LINES: `${ApiPrefix}/TopUpReconciliation/BankLines`,
  TOPUP_RUN_VALIDATE_AGENTS: `${ApiPrefix}/TopUpReconciliation/ValidateAgents`,
  TOPUP_RUN_START: `${ApiPrefix}/TopUpReconciliation/Start`,
  TOPUP_RUN_RERUN: `${ApiPrefix}/TopUpReconciliation/ReRun`,
  TOPUP_RUN_ROWS: `${ApiPrefix}/TopUpReconciliation/Rows`,
  TOPUP_RUN_TOPUP_CANDIDATES: `${ApiPrefix}/TopUpReconciliation/TopUpCandidates`,
  TOPUP_RUN_BANK_CANDIDATES: `${ApiPrefix}/TopUpReconciliation/BankCandidates`,
  TOPUP_RUN_SUMMARY: `${ApiPrefix}/TopUpReconciliation/Summary`,
  TOPUP_RUN_LOGS: `${ApiPrefix}/TopUpReconciliation/Logs`,
  TOPUP_RUN_MATCH: `${ApiPrefix}/TopUpReconciliation/Match`,
  TOPUP_RUN_SUSPEND: `${ApiPrefix}/TopUpReconciliation/Suspend`,
  TOPUP_RUN_HOLD: `${ApiPrefix}/TopUpReconciliation/Hold`,
  TOPUP_RUN_UNDO: `${ApiPrefix}/TopUpReconciliation/Undo`,
  TOPUP_WORKFLOW_SUBMIT: `${ApiPrefix}/TopUpReconciliationWorkflow/Submit`,
  TOPUP_WORKFLOW_APPROVE: `${ApiPrefix}/TopUpReconciliationWorkflow/Approve`,
  TOPUP_WORKFLOW_SEND_BACK: `${ApiPrefix}/TopUpReconciliationWorkflow/SendBack`,
  TOPUP_WORKFLOW_PROCESS: `${ApiPrefix}/TopUpReconciliationWorkflow/Process`,
  TOPUP_WORKFLOW_CANCEL: `${ApiPrefix}/TopUpReconciliationWorkflow/Cancel`,
  TOPUP_ENUM: `${ApiPrefix}/TopUpReconciliationEnum`,
  TOPUP_LOOKUP_BANKS: `${ApiPrefix}/Bank/DropdownForBank`,
  TOPUP_LOOKUP_BANK_ACCOUNTS: `${ApiPrefix}/BankAccount/DropdownForBankAccount`,
  TOPUP_LOOKUP_VOUCHER_CATEGORIES: `${ApiPrefix}/Transaction/DropdownForVoucherCategories`,
  TOPUP_LOOKUP_CONSOLIDATED_ACCOUNTS: `${ApiPrefix}/ChartofAccount/GetByGLCodeForGLMapping`

  // NOTE: there is no `OtaReconciliation/*` controller. The OTA Reconciliation
  // SCREEN is served by `StatementUpload/*` above, and previous runs by
  // `ReconciliationRun/*` - a placeholder block guessing at Add/Update/Delete
  // routes under that name was removed rather than left to mislead.
};

const ApiPrefix = 'api';

export const API = {
  //User dropdown
  GetDropdownForUsers: `${ApiPrefix}/User/DropdownForUsers`, // get

  // Financial Year
  GetFirstActiveFiscalYear: `${ApiPrefix}/FinancialYear/GetFirstActiveFinancialYear`,
  GetAllFiscalYear: `${ApiPrefix}/FinancialYear/GetAll?`,
  AddFiscalYear: `${ApiPrefix}/FinancialYear/Add`, // post
  UpdateFiscalYear: `${ApiPrefix}/FinancialYear/Update`, // update
  GetSingleFiscalYear: `${ApiPrefix}/FinancialYear/Get/`, // get single
  FiscalYearDropdown: `${ApiPrefix}/FinancialYear/DropdownForFinancialYears`,
  DeleteFiscalYear: `${ApiPrefix}/FinancialYear/Delete`, // delete
  IsActive: `${ApiPrefix}/FinancialYear/CanActiveFinancialYear`,
  GlCode: `${ApiPrefix}/ChartofAccount/GetByGLCode`,
  GetGlForVoucherEntry: `${ApiPrefix}/ChartofAccount/GetGlForVoucherEntry`,
  GetLastYear: `${ApiPrefix}/FinancialYear/GetLastFinancialYear`,
  GetAllRetainedGL: `${ApiPrefix}/FinancialYear/GetAllRetainedGL`,
  FinancialYearForReopen: `${ApiPrefix}/FinancialYear/FinancialYearForReopen`,
  GetFinancialYearByDate: `${ApiPrefix}/FinancialYear/GetFinancialYearByDate`,

  //weekend api
  AddWeekend: `${ApiPrefix}/WeekEnd/Add`, //add
  getallWeekend: `${ApiPrefix}/WeekEnd/GetAll?`, //getall
  UpdateWeekend: `${ApiPrefix}/WeekEnd/Update`, //update
  getupDeleteWeekend: `${ApiPrefix}/WeekEnd/Delete`, //delete
  getByIdeWeekend: `${ApiPrefix}/WeekEnd/Get`, //Get By Id

  //GL setup API
  GetDropdownForAccTypes: `${ApiPrefix}/ChartOfParentAccount/DropdownForAccTypes`, // get
  GetAllChartOfParentAccount: `${ApiPrefix}/ChartOfParentAccount/GetAll`, // get
  GetChartOfParentAccountTree: `${ApiPrefix}/ChartOfParentAccount/GetChartOfParentAccountTree`, // get
  GetParentGlById: `${ApiPrefix}/ChartOfParentAccount/Get`, // get
  ChartOfParentAccountGetByGLCodeAndTypeId: `${ApiPrefix}/ChartOfParentAccount/GetByGLCodeAndTypeId`, // get
  AddChartOfParentAccount: `${ApiPrefix}/ChartOfParentAccount/Add`,
  DeleteChartOfParentAccount: `${ApiPrefix}/ChartOfParentAccount/Delete`,
  UpdateChartOfParentAccount: `${ApiPrefix}/ChartOfParentAccount/Update`,

  //Sub GL API
  GetDropdownForCFSParentDetails: `${ApiPrefix}/CFSParentDetails/GetDropdownForCFSParentDetails`,
  GetActualSubGLCode: `${ApiPrefix}/ChartofAccount/GetActualSubGLCode/`,
  // Paginated (AccountNo, AccountName, IsActive, ..., PageNumber, PageSize).
  GetAllChartOfAccount: `${ApiPrefix}/ChartofAccount/GetAll`,
  AddChartOfAccount: `${ApiPrefix}/ChartofAccount/Add`,
  DeleteChartOfAccount: `${ApiPrefix}/ChartofAccount/Delete`,
  GetChartOfAccountById: `${ApiPrefix}/ChartofAccount/Get`,
  UpdateChartOfAccount: `${ApiPrefix}/ChartofAccount/Update`,

  // Holiday Setup API
  GetAllHolidayYear: `${ApiPrefix}/YearlyHoliday/GetAll?`,
  GetSingleHolidayYear: `${ApiPrefix}/YearlyHoliday/Get/`,
  UpdateHolidayYear: `${ApiPrefix}/YearlyHoliday/Update`,
  AddHolidayYear: `${ApiPrefix}/YearlyHoliday/Add`,
  DeleteHolidayYear: `${ApiPrefix}/YearlyHoliday/Delete`,
  GetHolidayYearById: `${ApiPrefix}/YearlyHoliday/GetByFinancialYearId/`,

  //Period Api
  AddPeriod: `${ApiPrefix}/Period/Add`,
  getAllPeriod: `${ApiPrefix}/Period/GetAll?`,
  updatePeriod: `${ApiPrefix}/Period/Update`,
  deletePeriod: `${ApiPrefix}/Period/Delete`,
  GetByFinancialYearId: `${ApiPrefix}/Period/GetByFinancialYearId`,

  //Currency setup Api
  AddCurrency: `${ApiPrefix}/CurrencyInformation/Add`,
  getallCurrency: `${ApiPrefix}/CurrencyInformation/GetAll?`,
  UpdateCurrency: `${ApiPrefix}/CurrencyInformation/Update`,
  getDeleteCurrency: `${ApiPrefix}/CurrencyInformation/Delete`,

  //Company setup Api
  GetDropdownForGlobalCurrencies: `${ApiPrefix}/CurrencyInformation/GetDropdownForGlobalCurrencies`,
  AddCompany: `${ApiPrefix}/CompanyInformation/Add`,
  getallCompany: `${ApiPrefix}/CompanyInformation/GetAll`,
  getallCompanyPublic: `${ApiPrefix}/CompanyInformation/GetAllPublic`,
  UpdateCompany: `${ApiPrefix}/CompanyInformation/Update`,
  IsModuleWiseTransactionDetailsExist: `${ApiPrefix}/Transaction/IsModuleWiseTransactionDetailsExist`,

  // GL Settings Api
  //
  // SettingConfiguration is REST-shaped: the backend dropped the verb segment
  // from these routes (`/Get/GlSetting` -> `/GlSetting`), so a read and its
  // write now share one URL and are told apart by the HTTP method. Verified
  // against the service's swagger: GlSetting is GET+PUT, AmountSeparator /
  // VoucherPostingMode / VoucherNumberFormat are GET+PATCH, and the three
  // *Dropdown routes are GET only. The paired constants below are kept
  // separate on purpose - the duplicate strings are not a copy-paste slip.
  GetGlSetting: `${ApiPrefix}/SettingConfiguration/GlSetting`,
  UpdateGlSetting: `${ApiPrefix}/SettingConfiguration/GlSetting`,

  GetAmountSeparatorDropdown: `${ApiPrefix}/SettingConfiguration/AmountSeparatorDropdown`,
  GetAmountSeparator: `${ApiPrefix}/SettingConfiguration/AmountSeparator`,
  PatchAmountSeparator: `${ApiPrefix}/SettingConfiguration/AmountSeparator`,
  //Voucher Posting Mode dropdown
  VoucherPostingModeDropdown: `${ApiPrefix}/SettingConfiguration/VoucherPostingModeDropdown`,
  GetVoucherPostingMode: `${ApiPrefix}/SettingConfiguration/VoucherPostingMode`,
  PatchVoucherPostingMode: `${ApiPrefix}/SettingConfiguration/VoucherPostingMode`,

  //Voucher Number Format
  VoucherNumberFormatDropdown: `${ApiPrefix}/SettingConfiguration/VoucherDateFormatDropdown`,
  GetVoucherNumberFormat: `${ApiPrefix}/SettingConfiguration/VoucherNumberFormat`,
  PatchVoucherNumberFormat: `${ApiPrefix}/SettingConfiguration/VoucherNumberFormat`,

  // System setup status (CommonSetup) - consumed by src/accounting/systemSetup.
  // `Status` carries the status only (every section's `data` is null);
  // `StatusAndData` adds each section's saved values and dropdown options.
  // Append `/${section}` to StatusAndData for one section, where section is a
  // SetupSection enum value (see SETUP_SECTION in systemSetupConfig.js).
  CommonSetupStatus: `${ApiPrefix}/CommonSetup/Status`,
  CommonSetupStatusAndData: `${ApiPrefix}/CommonSetup/StatusAndData`,

  //Currency Rate Api
  AddCurrencyRate: `${ApiPrefix}/CurrencyRateInformation/Add`,
  DropdownForCurrency: `${ApiPrefix}/CurrencyInformation/GetDropdownForCurrency`,
  GetallCurrencyRate: `${ApiPrefix}/CurrencyRateInformation/GetAll?`,
  GetConversionRate: `${ApiPrefix}/CurrencyRateInformation/GetConversionRate`,

  //GL setup API
  GetBranchesByGLId: `${ApiPrefix}/Branch/GetUnmappedBranches`,
  GetValidTransactionDate: `${ApiPrefix}/ValidTransactionDate/GetValidTransactionDate`,
  GetByGLCodeForGLMapping: `${ApiPrefix}/ChartofAccount/GetByGLCodeForGLMapping`,
  // Paged list of mapped pairs (`?PageNumber&PageSize`): `data.data` is flat rows
  // `{ contraGlId, contraGlNo, contraGlName, normalGlId, normalGlNo, normalGlName, branchCode }`.
  GetPaginatedContraGls: `${ApiPrefix}/ContraGlMap/GetPaginated`,
  // Contra GLs of one normal GL (`?normalGlId=<guid>`): `{ normalGlId,
  // normalGlNo, normalGlName, contraGls: [{ id, accountNo, accName, isMapped }] }`.
  GetContraGls: `${ApiPrefix}/ContraGlMap/GetContraGls`,
  // POST `{ normalGlId, addedItems: [{ contraGlId }], deletedItems: [{ contraGlId }] }`.
  MapContraGls: `${ApiPrefix}/ContraGlMap/Map`,

  //Branch GL Map
  GetBranchesForConsolidateAccount: `${ApiPrefix}/Branch/GetBranchesForConsolidateAccount`,
  GetGLListForBranch: `${ApiPrefix}/Branch/GetGLListForBranch`,
  AddGlCodeMapping: `${ApiPrefix}/ChartofAccount/GLCodeMappingAdd`,
  MultiGLCodeMappingByBranch: `${ApiPrefix}/ChartofAccount/MultiGLCodeMappingByBranch`,

  //policy add api
  // AddPolicy: `${ApiPrefix}/PolicyRule/Add`,
  GetAllBranchWisePolicy: `${ApiPrefix}/PolicyRule/GetAll?`,
  getPolicyId: `${ApiPrefix}/PolicyRule/Get`,
  getDeletePolicy: `${ApiPrefix}/PolicyRule/Delete`,
  DropdownForBranch: `${ApiPrefix}/Branch/DropdownForBranch`,
  UpdatePolicy: `${ApiPrefix}/PolicyRule/Update`,
  policyDropdown: `${ApiPrefix}/PolicyRule/DropdownForPolicyRule`,

  //chart of accounting tree list
  GetChartOfAccountTree: `${ApiPrefix}/ChartofAccount/GetChartOfAccountTree`,
  GetChartOfAccount_subGL: `${ApiPrefix}/ChartofAccount/GetChartOfAccounts`,
  GetChartOfAccountForSearching: `${ApiPrefix}/ChartofAccount/ChartOfAccountForSearching`,
  DropdownForAccount: `${ApiPrefix}/ChartofAccount/DropdownForAccountCategory`,

  //ADD CashFlow Parent Details
  AddCashFlowParentDetails: `${ApiPrefix}/CFSParentDetails/Add`,
  UpdateCashFlowParentDetails: `${ApiPrefix}/CFSParentDetails/Update`,
  GetAllCSFParentDetails: `${ApiPrefix}/CFSParentDetails/GetAll?`,
  GetOneCFSParentDetail: `${ApiPrefix}/CFSParentDetails/Get`,
  DeleteOneCFSParentDetail: `${ApiPrefix}/CFSParentDetails/Delete`,

  //Cash Flow Statement
  GetAllCaptions: `${ApiPrefix}/CashFlowCaption/GetAll`,
  AddCaptions: `${ApiPrefix}/CashFlowCaption/Add`,
  UpdateCaptions: `${ApiPrefix}/CashFlowCaption/Update`,
  DeleteCaptions: `${ApiPrefix}/CashFlowCaption/Delete`,
  GetCaptionParent: `${ApiPrefix}/CashFlowCaption/DropdownForCashFlowCaptions`,

  //CFS-COA Map
  AddMappedCOA_CFS: `${ApiPrefix}/CaptionAndChartOfAccountMap/Add`,
  GetMappedCOA_CFS: `${ApiPrefix}/CaptionAndChartOfAccountMap/GetCashFlowCaptionsMappedData`,

  // Transaction
  GetPeriodID: `${ApiPrefix}/Period/periodByTransDate`,
  AddTransaction: `${ApiPrefix}/Transaction/Add`,
  create_voucher_attachment__url: `${ApiPrefix}/Transaction/AddVoucherAttachments`,
  update_voucher_attachment__url: `${ApiPrefix}/Transaction/UpdateVoucherAttachments`,
  uploadMultiVoucherAttachments: `${ApiPrefix}/Transaction/UploadVoucherAttachments`,
  GetAllTransaction: `${ApiPrefix}/Transaction/GetAll?`,
  GetTransactionLog: `${ApiPrefix}/Transaction/GetAuditTransactionLogs`,
  GetAllReviewTransaction: `${ApiPrefix}/Transaction/GetAllReviewList?`,
  // Was Transaction/VoucherPosting (moved to VoucherEntry 2026-11-15).
  PostTransaction: `${ApiPrefix}/VoucherEntry/SingleVoucherPosting`,
  RejectVoucher: `${ApiPrefix}/Transaction/RejectVoucher`,
  RejectVoucherComment: `${ApiPrefix}/Transaction/RejectVoucherComment`,
  ApproveVoucher: `${ApiPrefix}/Transaction/ApproveVoucher`,
  ProcessReversedVoucher: `${ApiPrefix}/Transaction/ProcessReversedVoucher`,
  ToggleIgnore: `${ApiPrefix}/Transaction/ToggleIgnore`,
  BulkDelete: `${ApiPrefix}/Transaction/BulkDeleteUnpostedTransactions`,
  UpdatePostedTransaction: `${ApiPrefix}/Transaction/UpdatePostedVoucher`,
  FinancialDateTransaction: `${ApiPrefix}/FinancialYear/GetFinancialYearInfo`,
  GetPostedList: `${ApiPrefix}/Transaction/GetAllPostedVoucher?`,
  GetTransactionNo: `${ApiPrefix}/Transaction/GetVoucherByTransactionNo`,
  get_requisition_dropdown__url: `${ApiPrefix}/Requisition/DropdownForApprovedRequisition`,

  //voucher batch
  // Was Transaction/BatchWiseVoucherPosting (moved to VoucherEntry 2026-11-15).
  PostSingleOrMultipleBatch: `${ApiPrefix}/VoucherEntry/BatchVoucherPosting`,
  GetBatchList: `${ApiPrefix}/Transaction/GetAllBatchCode`,
  // Was Transaction/ModuleWiseTransactionMultipleAdd (and, for the old
  // single voucher, Transaction/ModuleWiseTransactionAdd) - moved to
  // VoucherEntry 2026-11-15. Same multipart `payload`, which now needs a root
  // `idempotencyKey` (see utils/idempotencyKey.js). Used by batch AND single
  // voucher create.
  PostMultipleVouchers: `${ApiPrefix}/VoucherEntry/Save`,
  DeleteSingleOrMultipleBatches: `${ApiPrefix}/Transaction/DeleteBatchWiseUnpostedTransactions`,

  //template of transaction
  DropDownListAccountingTemplate: `${ApiPrefix}/AccountingTemplate/DropdownForAccTemplate`,
  GetAccountingTemplateById: `${ApiPrefix}/AccountingTemplate/GetByAccTemplateId?`,
  GetPrePostingTransactionById: `${ApiPrefix}/Transaction/GetPrePostingTransaction`, //update
  AddAccountingTemplate: `${ApiPrefix}/AccountingTemplate/Add`,
  UpdateAccountingTemplate: `${ApiPrefix}/AccountingTemplate/Update`,
  GetAllAccountingTemplate: `${ApiPrefix}/AccountingTemplate/GetAll`,
  GetAccountingTemplate: `${ApiPrefix}/AccountingTemplate/Get`,
  DeleteAccountingTemplate: `${ApiPrefix}/AccountingTemplate/Delete`,
  GetTemplateNotification: `${ApiPrefix}/AccountingTemplate/GetNotification`,
  SaveTemplateNotification: `${ApiPrefix}/AccountingTemplate/SaveNotification`,
  ToggleTemplateNotification: `${ApiPrefix}/AccountingTemplate/ToggleNotification`,
  SendTemplateNotificationNow: `${ApiPrefix}/AccountingTemplate/SendNotificationNow`,

  //notification group
  NotificationGroupGetAll: `${ApiPrefix}/NotificationGroup/GetAll`,
  NotificationGroupGet: `${ApiPrefix}/NotificationGroup/Get`,
  NotificationGroupAdd: `${ApiPrefix}/NotificationGroup/Add`,
  NotificationGroupUpdate: `${ApiPrefix}/NotificationGroup/Update`,
  NotificationGroupDelete: `${ApiPrefix}/NotificationGroup/Delete`,
  NotificationGroupDropdown: `${ApiPrefix}/NotificationGroup/Dropdown`,
  NotificationGroupRoleDropdown: `${ApiPrefix}/NotificationGroup/RoleDropdown`,
  AddVoucherReview: `${ApiPrefix}/Transaction/ReviewVoucher`,
  GetPostedTransactionById: `${ApiPrefix}/Transaction/GetPostedTransaction`,
  DeleteUnPostedVoucherById: `${ApiPrefix}/Transaction/DeleteUnPostedVoucher`,
  GetModuleWiseTransactionById: `${ApiPrefix}/Transaction/GetModuleWiseTransactionById`,
  GetModuleWiseTransactionByIds: `${ApiPrefix}/Transaction/GetModuleWiseTransactionByIds`,
  // Was Transaction/ModuleWiseTransactionUpdate (moved to VoucherEntry
  // 2026-11-15). Same multipart `payload` (the bare voucher), which now needs
  // a root `idempotencyKey` too.
  ModuleWiseTransactionUpdate: `${ApiPrefix}/VoucherEntry/UpdateVoucher`,
  ModuleWiseTransactionReport: `${ApiPrefix}/Transaction/GetModuleWiseTransaction`,
  // All Export API - POST

  //-------------------------------- All Export API - POST --------------------------------

  BranchExport: `${ApiPrefix}/Branch/ExportExcel`,
  CurrencyExport: `${ApiPrefix}/CurrencyInformation/ExportExcel`,

  FinancialExport: `${ApiPrefix}/FinancialYear/ExportExcel`,
  ExportExcelForTransactionReport: `${ApiPrefix}/Transaction/ModuleWiseTransactionWithDetailsExportExcel`,
  AllTransactionExport: `${ApiPrefix}/Transaction/ModuleWiseTransactionExportExcel`,
  AllReviewExport: `${ApiPrefix}/Transaction/GetAllReviewExportExcel`,
  PostedVoucherExport: `${ApiPrefix}/Transaction/PostedVoucherExportExcel`,
  WeekendExport: `${ApiPrefix}/WeekEnd/ExportExcel`,
  HolidayExport: `${ApiPrefix}/YearlyHoliday/ExportExcel`,
  PolicyExport: `${ApiPrefix}/PolicyRule/ExportExcel`,
  CashFlowExport: `${ApiPrefix}/CFSParentDetails/ExportExcel`,

  //-- report configuration -- //
  get_all_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/GetAll`,
  create_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/Add`,
  update_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/Update`,
  get_by_id_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/Get`,
  delete_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/Delete`,
  fcr_dropdown_for_report_type__api: `${ApiPrefix}/FinancialReportCaption/DropdownForReportType`,
  frc_dropdown_for_captions__api: `${ApiPrefix}/FinancialReportCaption/DropdownForCaptions`,
  GetInitialDataByParentId: `${ApiPrefix}/FinancialReportCaption/GetInitialDataByParentId`,

  //-------------------------------- Report --------------------------------

  //report builder
  GetFinancialReportMappedData: `${ApiPrefix}/FinancialReportMap/GetFinancialReportMappedData`,
  AddFinancialReportMappedData: `${ApiPrefix}/FinancialReportMap/Add`,
  GetDropdownForArithmeticOperation: `${ApiPrefix}/FinancialReportMap/GetDropdownForArithmeticOperation`,
  GetDropdownForMapWith: `${ApiPrefix}/FinancialReportMap/GetDropdownForMapWith`,

  //cash flow
  GetCashFlowReport: `${ApiPrefix}/Report/CashFlow`,

  // trial balance
  // GetTrialBalance: `${ApiPrefix}/Report/TrialBalance`,
  GetTrialBalance: `${ApiPrefix}/Report/TrialBalanceDetails`,
  GetTrialBalanceDetails: `${ApiPrefix}/Report/TrialBalanceDetailsWithMeta`,

  GetIncomeStatementReport: `${ApiPrefix}/Report/IncomeStatement`,
  GetBalanceSheetReport: `${ApiPrefix}/Report/BalanceSheet`,
  GetBalanceSheetMonthWiseDetails: `${ApiPrefix}/Report/BalanceSheetMonthWiseDetails`,
  GetIncomeStatementMonthWiseDetails: `${ApiPrefix}/Report/IncomeStatementMonthWiseDetails`,
  GetTransactionReport: `${ApiPrefix}/Transaction/GetModuleWiseTransactionDetails`,
  GetPaymentReceipt: `${ApiPrefix}/Report/PaymentReceipt`,

  // ledger
  GetLedgerReports: `${ApiPrefix}/Report/Ledger`,
  GetLedgerReportSummary: `${ApiPrefix}/Report/LedgerSummary`,

  //Customer Ledger
  GetCustomerLedgerReport: `${ApiPrefix}/Report/CustomerPostedInvoiceLedger`,

  //Supplier Ledger
  GetSupplierLedgerReport: `${ApiPrefix}/Report/SupplierPostedInvoiceLedger`,

  //Employee Ledger
  GetEmployeeLedgerReport: `${ApiPrefix}/Report/EmployeePostedInvoiceLedger`,

  //Feeder Ledger
  GetFeederLedgerReport: `${ApiPrefix}/Report/FeederPostedInvoiceLedger`,

  //Bank Ledger
  GetBankLedgerReport: `${ApiPrefix}/Report/BankPostedInvoiceLedger`,

  //Income Statement
  CustomizedIncomeStatement: `${ApiPrefix}/Report/CustomizedIncomeStatement`,

  //Balance Sheet
  CustomizedBalanceSheet: `${ApiPrefix}/Report/CustomizedBalanceSheet`,

  //Cash Flow Statement
  CustomizedCashFlow: `${ApiPrefix}/Report/CustomizedCashFlow`,

  //Customer balance
  GetCustomerWiseBalance: `${ApiPrefix}/Report/CustomerWiseBalance`,

  //Supplier balance
  GetSupplierWiseBalance: `${ApiPrefix}/Report/SupplierWiseBalance`,
  GetEmployeeWiseBalance: `${ApiPrefix}/Report/EmployeeWiseBalance`,
  GetFeederWiseBalance: `${ApiPrefix}/Report/FeederWiseBalance`,

  // Activity report - "Details" view. Same request payload and the same
  // response envelope as the three above; the only difference is that every
  // balance arrives split into `debitAmount` / `creditAmount` instead of one
  // signed `balance`. The report type is chosen by swapping the endpoint, so
  // it is never part of the payload.
  GetCustomerWiseBalanceDrCr: `${ApiPrefix}/Report/CustomerWiseBalanceDrCr`,
  GetSupplierWiseBalanceDrCr: `${ApiPrefix}/Report/SupplierWiseBalanceDrCr`,
  GetEmployeeWiseBalanceDrCr: `${ApiPrefix}/Report/EmployeeWiseBalanceDrCr`,
  GetFeederWiseBalanceDrCr: `${ApiPrefix}/Report/FeederWiseBalanceDrCr`,
  ReconGlWiseBalance: `${ApiPrefix}/Report/ReconGlWiseBalance`,
  ReconGlWiseBalanceExcel: `${ApiPrefix}/Report/ReconGlWiseBalanceExcel`,

  //-------------------------------- Periodical Process --------------------------------
  GetDayOpenClose: `${ApiPrefix}/ValidTransactionDate/GetDayOpenClose?`, // get
  PostDayOpenClose: `${ApiPrefix}/ValidTransactionDate/DayOpenClose`,
  GetAllOpenCloseDate: `${ApiPrefix}/ValidTransactionDate/GetAllTransactionDates`,
  // POST_PREPOSTING_YEAR_CLOSING_API: `${ApiPrefix}/Transaction/PrePostingForYearClosing`,
  CALC_YEAR_CLOSE: `${ApiPrefix}/Transaction/CalculateYearClose`,
  CALC_YEAR_REOPEN: `${ApiPrefix}/Transaction/CalculateYearReopen`,
  CONF_YEAR_CLOSE: `${ApiPrefix}/Transaction/ConfirmYearClose`,
  CONF_YEAR_REOPEN: `${ApiPrefix}/Transaction/ConfirmYearReopen`,
  DELETE_TNX_REV_ENTRY: `${ApiPrefix}/Transaction/DeleteTransactionReverseEntry`,

  //-------------------------------- ota integration --------------------------------
  GET_ALL_MAPPING_API: `${ApiPrefix}/Mapping/GetAll?`,
  ADD_VOUCHER_PARTICULAR_GL_MAP_API: `${ApiPrefix}/Mapping/AddMap`,
  ADD_PARTICULAR_GL_CREATE_AND_MAP_API: `${ApiPrefix}/Mapping/Add`,
  DEL_VOUCHER_PARTICULAR_GL_MAP_API: `${ApiPrefix}/Mapping/Delete`,
  UPDATE_VOUCHER_PARTICULAR_GL_MAP_API: `${ApiPrefix}/Mapping/UpdateMap`,
  ALL_INTEGRATED_DATA: `${ApiPrefix}/Mapping/GetIntegratedData`,

  // common coa
  COMMON_COA_MAP_EXPORT_API: `${ApiPrefix}/`, // get
  // supplier coa
  SUPPLIER_COA_MAP_EXPORT_API: `${ApiPrefix}/`, // get
  // voucher wise particular map
  GET_VOUCHER_WISE_PARTICULAR_MAP_API: `${ApiPrefix}/Mapping/GetAllVoucherTypeandParticularMap?`, // get
  VOUCHER_WISE_PARTICULAR_MAP_EXPORT_API: `${ApiPrefix}/`, // get
  // chart of parent account map
  CHART_OF_PARENT_ACCOUNT_MAP_EXPORT_API: `${ApiPrefix}/`, // get
  // map dropdowns
  DROPDOWN_FOR_OPERATIONS_MAP_API: `${ApiPrefix}/Mapping/DropdownForOperations`,
  DROPDOWN_FOR_VOUCHER_PARTICULARS_MAP_API: `${ApiPrefix}/Mapping/DropdownForVoucherParticulars`,
  DROPDOWN_FOR_VOUCHER_TYPES_MAP_API: `${ApiPrefix}/Mapping/DropdownForVoucherTypes`,
  GET_CPA_PARTICULAR_API: `${ApiPrefix}/Mapping/GetChartOfParentAccountAndParticular`,

  //-------------------------------- cheque management --------------------------------

  //Bank Info
  ADD_BANK: `${ApiPrefix}/Bank/Add`,
  BANK_LIST: `${ApiPrefix}/Bank/GetAll`,
  UPDATE_BANK: `${ApiPrefix}/Bank/Update`,
  DEL_BANK: `${ApiPrefix}/Bank/Delete`,
  DROPDOWN_BANK: `${ApiPrefix}/Bank/DropdownForBank`,
  EXCEL_BANK: `${ApiPrefix}/Bank/ExportExcel`,

  //-------------------------------- Bank Account --------------------------------
  ADD_BANK_ACCOUNT: `${ApiPrefix}/BankAccount/Add`,
  BANK_ACCOUNT_LIST: `${ApiPrefix}/BankAccount/GetAll`,
  BANK_ACCOUNT_ID: `${ApiPrefix}/BankAccount/Get`,
  UPDATE_BANK_ACCOUNT: `${ApiPrefix}/BankAccount/Update`,
  DEL_BANK_ACCOUNT: `${ApiPrefix}/BankAccount/Delete`,
  DROPDOWN_ACCOUNT_TYPES: `${ApiPrefix}/BankAccount/DropdownForBankAccountTypes`,
  DROPDOWN_ACCOUNT: `${ApiPrefix}/BankAccount/DropdownForBankAccount`,
  DROPDOWN_ACCOUNT_FOR: `${ApiPrefix}/BankAccount/DropdownAccountFor`,
  EXCEL_ACCOUNT: `${ApiPrefix}/BankAccount/ExportExcel`,

  //-------------------------------- Bank Branch --------------------------------
  ADD_BANK_BRANCH: `${ApiPrefix}/BankBranch/Add`,
  BANK_BRANCH_LIST: `${ApiPrefix}/BankBranch/GetAll`,
  BANK_BRANCH_ID: `${ApiPrefix}/BankBranch/Get`,
  UPDATE_BANK_BRANCH: `${ApiPrefix}/BankBranch/Update`,
  DEL_BANK_BRANCH: `${ApiPrefix}/BankBranch/Delete`,
  DROPDOWN_BANK_BRANCH: `${ApiPrefix}/BankBranch/DropdownForBankBranch`,
  EXCEL_BRANCH: `${ApiPrefix}/BankBranch/ExportExcel`,

  //-------------------------------- Gateway Account Map --------------------------------

  GATEWAY_DD: `${ApiPrefix}/GatewayChannel/GetDropdownForGatewayChannels`,
  GATEWAY_ACC_MAP_LIST: `${ApiPrefix}/MapGatewayChannelWithBankAccounts/GetAll`,
  ADD_GATEWAY_ACC_MAP: `${ApiPrefix}/MapGatewayChannelWithBankAccounts/MapGatewayChannelWithBankAccount`,
  DELETE_GATEWAY_ACC_MAP: `${ApiPrefix}/MapGatewayChannelWithBankAccounts/Delete`,
  UPDATE_GATEWAY_ACC_MAP: `${ApiPrefix}/MapGatewayChannelWithBankAccounts/Update`,

  //-------------------------------- Gateway --------------------------------

  ADD_GATEWAY: `${ApiPrefix}/GatewayChannel/Add`,
  UPDATE_GATEWAY: `${ApiPrefix}/GatewayChannel/Update`,
  DELETE_GATEWAY: `${ApiPrefix}/GatewayChannel/Delete`,
  GET_GATEWAY: `${ApiPrefix}/GatewayChannel/GetAll`,

  //-------------------------------- Subsidiary GL --------------------------------
  ADD_CHEQUE: `${ApiPrefix}/ChequeManagement/Add`,
  UPDATE_CHEQUE: `${ApiPrefix}/ChequeManagement/Update`,
  UPDATE_CHEQUE_STATUS: `${ApiPrefix}/ChequeManagement/StatusUpdate`,
  CHEQUE_LIST: `${ApiPrefix}/ChequeManagement/GetAll`,
  DROPDOWN_CHEQUE_STATUS: `${ApiPrefix}/ChequeManagement/DropdownForChequeStatus`,

  //-------------------------------- ACC integration --------------------------------

  //operation
  ADD_OPERATION: `${ApiPrefix}/Operation/Add`,
  OPERATION_LIST: `${ApiPrefix}/Operation/GetAll`,
  UPDATE_OPERATION: `${ApiPrefix}/Operation/Update`,
  DEL_OPERATION: `${ApiPrefix}/Operation/Delete`,

  //-------------------------------- Partner Group --------------------------------
  PARTNER_GROUP_LIST: `${ApiPrefix}/PartnerGroup/GetAll`,
  ADD_PARTNER_GROUP: `${ApiPrefix}/PartnerGroup/Add`,
  UPDATE_PARTNER_GROUP: `${ApiPrefix}/PartnerGroup/Update`,
  DEL_PARTNER_GROUP: `${ApiPrefix}/PartnerGroup/Delete`,
  PARTNER_GROUP_DROPDOWN: `${ApiPrefix}/PartnerGroup/DropdownForPartnerGroup`,
  PARTNER_GROUP_GET_BY_ID: `${ApiPrefix}/PartnerGroup/Get`,
  PARTNER_GROUP_GENERATE_CODE: `${ApiPrefix}/PartnerGroup/GeneratePartnerGroupCode`,
  DROPDOWN_OPERATION: `${ApiPrefix}/Operation/DropdownForOperations`,

  //Voucher Type
  ADD_VOUCHER_TYPE: `${ApiPrefix}/VoucherType/Add`,
  VOUCHER_TYPE_LIST: `${ApiPrefix}/VoucherType/GetAll`,
  UPDATE_VOUCHER_TYPE: `${ApiPrefix}/VoucherType/Update`,
  DEL_VOUCHER_TYPE: `${ApiPrefix}/VoucherType/Delete`,
  DROPDOWN_VOUCHER_TYPE: `${ApiPrefix}/VoucherType/DropdownForVoucherTypes`,

  // Voucher Particular
  ADD_VOUCHER_PARTICULAR: `${ApiPrefix}/VoucherParticular/Add`,
  VOUCHER_PARTICULAR_LIST: `${ApiPrefix}/VoucherParticular/GetAll`,
  UPDATE_VOUCHER_PARTICULAR: `${ApiPrefix}/VoucherParticular/Update`,
  DEL_VOUCHER_PARTICULAR: `${ApiPrefix}/VoucherParticular/Delete`,
  DROPDOWN_VOUCHER_PARTICULAR: `${ApiPrefix}/VoucherParticular/DropdownForVoucherParticular`,

  // Voucher Type Particular Map
  // Legacy constant name - the route is the voucher-type -> Chart of Account
  // map. Read by both ACC Integration map screens (VoucherTypeParticularMapCreate
  // and VoucherWiseGLmap), each with `?voucherTypeId=`.
  GET_OPERATION_TYPE_MAP: `${ApiPrefix}/VoucherTypeAndChartOfAccountMap/GetVoucherTypeAndChartOfAccountMaps`,
  // Bulk re-map: PUT an ARRAY of
  // { id, chartofAccountId, accountCode } - one entry per changed row.
  UPDATE_VOUCHER_TYPE_COA_MAP: `${ApiPrefix}/VoucherTypeAndChartOfAccountMap/UpdateChartOfAccount`,
  ADD_VOUCHER_TYPE_PARTICULAR: `${ApiPrefix}/VoucherTypeAndParticularMap/Add`,
  ADD_VOUCHER_TYPE_AND_CHART_OF_ACCOUNT_MAP: `${ApiPrefix}/VoucherTypeAndChartOfAccountMap/Add`,
  VOUCHER_TYPE_PARTICULAR_LIST: `${ApiPrefix}/VoucherTypeAndParticularMap/GetAll`,
  UPDATE_VOUCHER_TYPE_PARTICULAR: `${ApiPrefix}/VoucherTypeAndParticularMap/Update`,
  DEL_VOUCHER_TYPE_PARTICULAR: `${ApiPrefix}/VoucherTypeAndParticularMap/Delete`,

  GET_PROFIT_CENTERS: `${ApiPrefix}/ProfitCenter/GetDropdownForProfitCenters`,
  GET_DEPARTMENTS: `${ApiPrefix}/DepartmentSetup/GetDropdownForDepartmentSetup`,
  GET_FINANCIAL_CENTERS: `${ApiPrefix}/FinancialCenter/GetDropdownForFinancialSetups`,

  // Particular wise GL Map
  PARTICULAR_WISE_GL: `${ApiPrefix}/ChartOfAccountAndParticularMap/GetChartOfAccountAndParticularMap`,
  ADD_PARTICULAR_WISE_GL: `${ApiPrefix}/ChartOfAccountAndParticularMap/AddMap`,

  //Account Code
  SET_ACC_CODE: `${ApiPrefix}/ChartofAccount/UpdateCOACodes`,

  //-------------------------------- Central Configuration --------------------------------
  // Branch Setup
  CreateBranch: `${ApiPrefix}/Branch/Add`,
  UpdateBranch: `${ApiPrefix}/Branch/Update`,
  DeleteBranch: `${ApiPrefix}/Branch/Delete`,
  GetAllBranches: `${ApiPrefix}/Branch/GetAll`,

  // Airport Setup
  CreateAirport: `${ApiPrefix}/Airport/Add`,
  UpdateAirport: `${ApiPrefix}/Airport/Update`,
  DeleteAirport: `${ApiPrefix}/Airport/Delete`,
  GetAllAirport: `${ApiPrefix}/Airport/GetAll`,
  ExportExcelAirport: `${ApiPrefix}/Airport/ExportExcel`,
  DropdownForAirport: `${ApiPrefix}/Airport/DropdownForAirport`,

  // POS Setup
  CreatePOS: `${ApiPrefix}/POS/Add`,
  UpdatePOS: `${ApiPrefix}/POS/Update`,
  DeletePOS: `${ApiPrefix}/POS/Delete`,
  GetAllPOS: `${ApiPrefix}/POS/GetAll`,
  ExportExcelPOS: `${ApiPrefix}/POS/ExportExcel`,
  DropdownForPOS: `${ApiPrefix}/POS/DropdownForPOS`,

  //User Branch
  ADD_USER_BRANCH_LIST: `${ApiPrefix}/UserBranch/Add`,
  USER_BRANCH_LIST: `${ApiPrefix}/UserBranch/GetAll`,
  DEL_USER_BRANCH_LIST: `${ApiPrefix}/UserBranch/Delete`,
  UPDATE_USER_BRANCH_LIST: `${ApiPrefix}/UserBranch/Update`,
  USER_BRANCH_EXPORT: `${ApiPrefix}/UserBranch/ExportExcel`,
  BRANCH_BY_USER_ID: `${ApiPrefix}/UserBranch/DropdownForUserBranch`,
  BRANCH_USER_ROLE: `${ApiPrefix}/UserBranch/UpsertMapping`,

  //-posting-key
  get_all_posting_key__api: `${ApiPrefix}/PostingKey/GetAll`,
  create_posting_key__api: `${ApiPrefix}/PostingKey/Add`,
  update_posting_key__api: `${ApiPrefix}/PostingKey/Update`,
  get_posting_key__api: `${ApiPrefix}/PostingKey/Get`,
  delete_posting_key__api: `${ApiPrefix}/PostingKey/Delete`,
  //-GLIndicator
  get_all_spgl__api: `${ApiPrefix}/GLIndicator/GetAll`,
  create_spgl__api: `${ApiPrefix}/GLIndicator/Add`,
  update_spgl__api: `${ApiPrefix}/GLIndicator/Update`,
  get_spgl__api: `${ApiPrefix}/GLIndicator/Get`,
  delete_spgl__api: `${ApiPrefix}/GLIndicator/Delete`,
  //-voucher-category
  get_all_voucher_category__api: `${ApiPrefix}/VoucherCategory/GetAll`,
  get_voucher_category__api: `${ApiPrefix}/VoucherCategory/Get`,
  create_voucher_category__api: `${ApiPrefix}/VoucherCategory/Add`,
  update_voucher_category__api: `${ApiPrefix}/VoucherCategory/Update`,
  delete_voucher_category__api: `${ApiPrefix}/VoucherCategory/Delete`,
  //-account-category
  get_all_account_category__api: `${ApiPrefix}/AccountCategory/GetAll`,
  get_account_category__api: `${ApiPrefix}/AccountCategory/Get`,
  create_account_category__api: `${ApiPrefix}/AccountCategory/Add`,
  update_account_category__api: `${ApiPrefix}/AccountCategory/Update`,
  delete_account_category__api: `${ApiPrefix}/AccountCategory/Delete`,
  //-group-wise-customer-code-range
  get_all_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/GetAll`,
  get_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/Get`,
  create_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/Add`,
  update_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/Update`,
  delete_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/Delete`,
  //-group-wise-supplier-code-range
  get_all_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/GetAll`,
  get_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/Get`,
  create_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/Add`,
  update_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/Update`,
  delete_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/Delete`,
  //Consumer User Map
  ADD_CONSUMER_USER: `${ApiPrefix}/ApiConsumerWithUserMap/Add`,
  CONSUMER_USER_LIST: `${ApiPrefix}/ApiConsumerWithUserMap/GetAll`,
  DEL_CONSUMER_USER: `${ApiPrefix}/ApiConsumerWithUserMap/Delete`,
  UPDATE_CONSUMER_USER: `${ApiPrefix}/ApiConsumerWithUserMap/Update`,

  //Get Subsidiary Digit Sum
  SUBSIDIARY_DIGIT_SUM: `${ApiPrefix}/ChartofAccount/GetSubsidiryDigitSuggation`,

  //-------------------------------- Account Receivable --------------------------------
  GET_LIST_CUSTOMER: `${ApiPrefix}/Customer/GetAll`,
  ADD_CUSTOMER: `${ApiPrefix}/Customer/Add`,
  UPDATE_CUSTOMER: `${ApiPrefix}/Customer/Update`,
  DELETE_CUSTOMER: `${ApiPrefix}/Customer/Delete`,
  DOWNLOAD_CUSTOMER: `${ApiPrefix}/Customer/GetAgentsExportExcel`,
  CUSTOMER_GROUPS_DD: `${ApiPrefix}/Customer/DropdownForGroups`,
  CUSTOMER_DD: `${ApiPrefix}/Customer/DropdownForCustomers`,
  CUSTOMER_EXPORT: `${ApiPrefix}/Customer/GetCustomersExportExcel`,
  // Suggested next code for the Add form -> data.agencyCode
  GENERATE_CUSTOMER_CODE: `${ApiPrefix}/Customer/GenerateAgencyCode`,

  //-------------------------------- Employee --------------------------------
  GET_LIST_EMPLOYEE: `${ApiPrefix}/Employee/GetAll`,
  GET_EMPLOYEE: `${ApiPrefix}/Employee/Get`,
  ADD_EMPLOYEE: `${ApiPrefix}/Employee/Add`,
  UPDATE_EMPLOYEE: `${ApiPrefix}/Employee/Update`,
  DELETE_EMPLOYEE: `${ApiPrefix}/Employee/Delete`,
  EMPLOYEE_DD: `${ApiPrefix}/Employee/DropdownForEmployee`,
  // GET ?departmentId= -> [{ employeeId, employeeUserId, employeeName, mobileNumber, emailAddress }]
  EMPLOYEES_BY_DEPARTMENT: `${ApiPrefix}/Employee/EmployeesByDepartMentId`,
  // Suggested next code for the Add form -> data.employeeCode
  GENERATE_EMPLOYEE_CODE: `${ApiPrefix}/Employee/GenerateEmployeeCode`,
  // POST, body = EmployeeFilterDto (see toEmployeeExportFilter)
  EMPLOYEE_EXPORT: `${ApiPrefix}/Employee/GetEmployeeExportExcel`,

  EMPLOYEE_RECON_GL_MAP: `${ApiPrefix}/EmployeeReconGlMap/GetEmployeeReconGls`,
  EMPLOYEE_RECON_GL_ADD: `${ApiPrefix}/EmployeeReconGlMap/EmployeeReconGlMap`,
  EMPLOYEE_RECON_GL_MAP_LIST: `${ApiPrefix}/EmployeeReconGlMap/GetPaginatedReconGlMaps`,

  CUSTOMER_RECON_GL_MAP: `${ApiPrefix}/CustomerReconGlMap/GetCustomerReconGls`,
  CUSTOMER_RECON_GL_ADD: `${ApiPrefix}/CustomerReconGlMap/CustomerReconGlMap`,
  CUSTOMER_RECON_GL_MAP_LIST: `${ApiPrefix}/CustomerReconGlMap/GetPaginatedReconGlMaps`,
  CUSTOMER_INDICATOR_LIST: `${ApiPrefix}/CustomerReconGlMap/DropdownForCustomerWithReconGls`,
  SUPPLIER_INDICATOR_LIST: `${ApiPrefix}/SupplierReconGlMap/DropdownForSupplierWithReconGls`,

  //-------------------------------- Account Payable --------------------------------
  GET_LIST_SUPPLIER: `${ApiPrefix}/Supplier/GetAll`,
  ADD_SUPPLIER: `${ApiPrefix}/Supplier/Add`,
  UPDATE_SUPPLIER: `${ApiPrefix}/Supplier/Update`,
  DELETE_SUPPLIER: `${ApiPrefix}/Supplier/Delete`,
  DOWNLOAD_SUPPLIER: `${ApiPrefix}/Supplier/GetSupplierExportExcel`,
  SUPPLIER_GROUPS_DD: `${ApiPrefix}/Supplier/GetDropdownForSupplierGroupType`,
  SUPPLIER_DD: `${ApiPrefix}/Supplier/GetDropdownForSupplier`,
  // Suggested next code for the Add form -> data.supplierCode
  GENERATE_SUPPLIER_CODE: `${ApiPrefix}/Supplier/GenerateSupplierCode`,

  SUPPLIER_RECON_GL_MAP: `${ApiPrefix}/SupplierReconGlMap/GetSupplierReconGlMap`,
  SUPPLIER_RECON_GL_MAP_LIST: `${ApiPrefix}/SupplierReconGlMap/GetAll`,
  SUPPLIER_RECON_GL_ADD: `${ApiPrefix}/SupplierReconGlMap/MapSupplierAndReconGl`,

  //-------------------------------- Feeder Ledger --------------------------------
  GET_LIST_FEEDER: `${ApiPrefix}/Feeder/GetAll`,
  ADD_FEEDER: `${ApiPrefix}/Feeder/Add`,
  UPDATE_FEEDER: `${ApiPrefix}/Feeder/Update`,
  DELETE_FEEDER: `${ApiPrefix}/Feeder/Delete`,
  // Query params: reconGlId (guid), hasReconGL (bool), active (bool)
  FEEDER_DD: `${ApiPrefix}/Feeder/Dropdown`,
  // Suggested next code for the Add form. ASSUMED -> data.feederCode, by
  // pattern with the Customer/Supplier/Employee siblings: not deployed on the
  // dev backend yet (404 on 2026-10-06), so the shape is unconfirmed. Until it
  // is live the Feeder Add form just starts with an empty code, as before.
  GENERATE_FEEDER_CODE: `${ApiPrefix}/Feeder/GenerateFeederCode`,
  // POST, body = FeederFilterDto (see toFeederExportFilter)
  FEEDER_EXPORT: `${ApiPrefix}/Feeder/GetFeederExportExcel`,

  FEEDER_RECON_GL_MAP: `${ApiPrefix}/FeederReconGlMap/GetPartiesByReconGl`,
  FEEDER_RECON_GL_MAP_LIST: `${ApiPrefix}/FeederReconGlMap/GetPaginatedReconGlMaps`,
  FEEDER_RECON_GL_ADD: `${ApiPrefix}/FeederReconGlMap/SaveMap`,

  //-------------------------------- Common Dropdown --------------------------------
  PAYMENT_TERMS_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPaymentTerms`,
  TAX_TYPE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForWithholdingTaxTypes`,
  TAX_CODE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForWithholdingTaxCode`,
  SP_CODE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForReconChartOfAccounts`,

  RECON_GL_FOR_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForReconGLFor`,
  RECON_REPORT_COL_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForReconciliationReportColumn`,
  PERIODS_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPeriods`,
  POSTING_KEYS_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPostingKeys`,
  NOTIFICATION_CHANNELS_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForNotificationChannels`,
  NOTIFICATION_PRIORITIES_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForNotificationPriorities`,
  DOCUMENT_TYPES_DD: `${ApiPrefix}/Transaction/DropdownForVoucherCategories`,
  SERVICES_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForServices`,
  DATA_SOURCES_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForDataSources`,
  DATE_TYPES_DD: `${ApiPrefix}/Transaction/GetDropdownForDateTypes`,
  API_CONSUMER_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForApiConsumers`,
  API_CONSUMER_TYPE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForConsumerTypes`,
  PURPOSE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPurpose`,
  REF_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForVoucherReferenceNumber`,
  Country_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForCountry`,
  GetDropdownForBranchTypes: `${ApiPrefix}/CommonDropdown/GetDropdownForBranchTypes`,
  GetDropdownForPosTypes: `${ApiPrefix}/CommonDropdown/GetDropdownForPosTypes`,
  GetDropdownForAccountSubTypes: `${ApiPrefix}/CommonDropdown/GetDropdownForAccountSubTypes`,
  GetDropdownForRateTypes: `${ApiPrefix}/CommonDropdown/GetDropdownForRateTypes`,
  GetDropdownForAccountComboFormat: `${ApiPrefix}/CommonDropdown/GetDropdownForAccountComboFormat`,
  GetDropdownForCoaView: `${ApiPrefix}/CommonDropdown/GetDropdownForCoaView`,

  //-------------------------------- Audit Status --------------------------------
  GET_ALL_SCH_LOGS: `${ApiPrefix}/SchedulerLogs/GetAll`,
  ExecuteTransaction: `${ApiPrefix}/SchedulerLogs/ExecuteTransaction`,

  //-------------------------------- Inbox Log --------------------------------
  GET_ALL_INBOX_LOG: `${ApiPrefix}/Integrations/GetAll`,
  GetTransactionsByEventId: `${ApiPrefix}/Integrations/GetTransactionsByEventId`,

  //-------------------------------- Generic Entry --------------------------------
  TAB_DD: `${ApiPrefix}/GenericEntity/GetDropdownForEntities`,
  GET_TAB: `${ApiPrefix}/GenericEntity/GetAll`,
  GET_FUNC: `${ApiPrefix}/GenericEntity/GetFunctionDefinitions`,
  DELETE_TAB: `${ApiPrefix}/GenericEntity/Delete`,
  INSERT_INTO_TAB: `${ApiPrefix}/GenericEntity/Add`,
  UPDATE_TAB: `${ApiPrefix}/GenericEntity/Update`,

  //-------------------------------- Cache Master --------------------------------
  CACHE_KEYS: `${ApiPrefix}/Cache/GetKeys`, // get, optional ?search=
  CACHE_REMOVE_BY_KEY: `${ApiPrefix}/Cache/RemoveByKey`, // delete ?key=&isPrefix=
  CACHE_REMOVE_ALL: `${ApiPrefix}/Cache/RemoveAll`, // delete

  //-------------------------------- Profit Center --------------------------------
  getallProfitCenter: `${ApiPrefix}/ProfitCenter/GetAll`,
  AddProfitCenter: `${ApiPrefix}/ProfitCenter/Add`,
  UpdateProfitCenter: `${ApiPrefix}/ProfitCenter/Update`,
  DeleteProfitCenter: `${ApiPrefix}/ProfitCenter/Delete`,
  GetDropdownForProfitCenters: `${ApiPrefix}/ProfitCenter/GetDropdownForProfitCenters`,

  //-------------------------------- Financial Center --------------------------------
  getallFinancialCenter: `${ApiPrefix}/FinancialCenter/GetAll`,
  AddFinancialCenter: `${ApiPrefix}/FinancialCenter/Add`,
  UpdateFinancialCenter: `${ApiPrefix}/FinancialCenter/Update`,
  DeleteFinancialCenter: `${ApiPrefix}/FinancialCenter/Delete`,
  GetDropdownForFinancialSetups: `${ApiPrefix}/FinancialCenter/GetDropdownForFinancialSetups`,

  //-------------------------------- Business Center --------------------------------
  getallBusinessCenter: `${ApiPrefix}/BusinessCenter/GetAll`,
  AddBusinessCenter: `${ApiPrefix}/BusinessCenter/Add`,
  UpdateBusinessCenter: `${ApiPrefix}/BusinessCenter/Update`,
  DeleteBusinessCenter: `${ApiPrefix}/BusinessCenter/Delete`,
  GetDropdownForBusinessCenters: `${ApiPrefix}/BusinessCenter/GetDropdownForBusinessCenters`,

  //-------------------------------- Department Info (api/Department) --------------------------------
  // Moved from the requisition service 2026-11-16 (requisition API.DEPARTMENT_*
  // / DROPDOWN_FOR_DEP). A different controller from DepartmentSetup below.
  DEPARTMENT_INFO_LIST: `${ApiPrefix}/Department/GetAll`, // get
  DEPARTMENT_INFO_ADD: `${ApiPrefix}/Department/Add`, // post { name }
  DEPARTMENT_INFO_UPDATE: `${ApiPrefix}/Department/Update`, // put { id, name }
  DEPARTMENT_INFO_DELETE: `${ApiPrefix}/Department/Delete`, // delete /{id}
  DEPARTMENT_INFO_DROPDOWN: `${ApiPrefix}/Department/DropdownForDepartments`, // get
  DEPARTMENT_INFO_EXPORT: `${ApiPrefix}/Department/DepartmentExportExcel`, // post DepartmentFilterDto

  //-------------------------------- Department --------------------------------
  getallDepartment: `${ApiPrefix}/DepartmentSetup/GetAll`,
  AddDepartment: `${ApiPrefix}/DepartmentSetup/Add`,
  UpdateDepartment: `${ApiPrefix}/DepartmentSetup/Update`,
  DeleteDepartment: `${ApiPrefix}/DepartmentSetup/Delete`,
  GetDropdownForDepartmentSetup: `${ApiPrefix}/DepartmentSetup/GetDropdownForDepartmentSetup`,

  CENTER_CONFIGURATION_LIST: `${ApiPrefix}/CenterConfigurationSetup/GetAll`,
  ADD_CENTER_CONFIGURATION: `${ApiPrefix}/CenterConfigurationSetup/Add`,
  UPDATE_CENTER_CONFIGURATION: `${ApiPrefix}/CenterConfigurationSetup/Update`,
  DELETE_CENTER_CONFIGURATION: `${ApiPrefix}/CenterConfigurationSetup/Delete`,
  GET_CENTER_CONFIGURATION_BY_ID: `${ApiPrefix}/CenterConfigurationSetup/Get`,

  VOUCHER_TYPE_OPERATION_MAP_LIST: `${ApiPrefix}/OperationVoucherTypeMap/GetAll`,
  VOUCHER_TYPE_WISE_OPERATION: `${ApiPrefix}/OperationVoucherTypeMap/VoucherTypeWiseOperations`,
  OPERATION_WISE_VOUCHER_TYPE: `${ApiPrefix}/OperationVoucherTypeMap/OperationWiseVoucherType`,
  OPERATION_VOUCHER_TYPE_MAP_ADD: `${ApiPrefix}/OperationVoucherTypeMap/Add`,

  // Budget Management
  GET_ALL_BUDGET_HEAD: `${ApiPrefix}/BudgetHead/GetAll`,
  GET_ALL_BUDGET_GL_MAPPINGS: `${ApiPrefix}/BudgetGLMapping/GetAllBudgetGlMaps`,
  DROPDOWN_FOR_BUDGET_CATEGORY: `${ApiPrefix}/CommonDropdown/GetDropdownForBudgetCategory`,
  AddBudgetHead: `${ApiPrefix}/BudgetHead/Add`,
  UpdateBudgetHead: `${ApiPrefix}/BudgetHead/Update`,
  DeleteBudgetHead: `${ApiPrefix}/BudgetHead/Delete`,
  BUDGET_HEAD_DROPDOWN: `${ApiPrefix}/BudgetHead/DropdownForBudgetHead`,
  //BUDGET_GL_MAPPINGS_BY_BUDGET_HEAD: `${ApiPrefix}/BudgetGLMapping/GetBudgetGLMapByBudgetHeadId`,
  BUDGET_GL_MAPPINGS_BY_BUDGET_HEAD: `${ApiPrefix}/BudgetGLMapping/GetBudgetGLMapByHeadId`,
  ADD_BUDGET_GL_MAPPING: `${ApiPrefix}/BudgetGLMapping/Add`,
  GET_BUDGET_WISE_AMOUNT: `${ApiPrefix}/BudgetHeadWiseAmount/GetBudgetWiseAmount`,
  GET_ALL_BUDGET_WISE_AMOUNT: `${ApiPrefix}/BudgetHeadWiseAmount/GetAllBudgetWiseAmount`,
  ADD_BUDGET_WISE_AMOUNT: `${ApiPrefix}/BudgetHeadWiseAmount/Add`,
  FETCH_BUDGET_AMT: `${ApiPrefix}/BudgetHeadWiseAmount/GetTotalBudgetAmount`,
  GET_BUDGET_HEAD_DROPDOWN: `${ApiPrefix}/BudgetHeadWiseAmount/GetBudgetHeadDropdown`,

  /// financial year dropdown
  DROPDOWN_FOR_BUDGET_HEAD: `${ApiPrefix}/BudgetHead/DropdownForBudgetHead`,

  // budget report
  GET_BUDGET_ALLOCATION_REPORT: `${ApiPrefix}/BudgetHeadWiseAmount/GetBudgetAllocationReport`,
  GET_BUDGET_VARIANCE_REPORT: `${ApiPrefix}/BudgetHeadWiseAmount/GetBudgetVarianceDetailsReport`,

  //-------------------------------- Voucher type wise Gl mapping --------------------------------
  GetVoucherTypeWiseGlMap: `${ApiPrefix}/VoucherTypeWiseGlMap/GetAll`,
  GetVoucherTypeWiseGlMapUnMappedGl: `${ApiPrefix}/VoucherTypeWiseGlMap/GetUnMappedGl`,
  GetVoucherTypeWiseGlMapDelete: `${ApiPrefix}/VoucherTypeWiseGlMap/Delete`,
  GetVoucherTypeWiseGlMapAdd: `${ApiPrefix}/VoucherTypeWiseGlMap/Add`,
  GetVoucherTypeWiseGlMapUpdate: `${ApiPrefix}/VoucherTypeWiseGlMap/Update`,

  //-------------------------------- Released Versions --------------------------------
  // Repository tags + their release notes, proxied by the backend from GitLab.
  GetReleasedVersions: `${ApiPrefix}/ReleaseVersion/GetAll`,

  //-------------------------------- Voucher Access Control (GlAccess) --------------------------------
  // One GET/PUT pair per tab of the Voucher Access Control page. Each pair is
  // its own backend resource, not three views of one - the tabs share no data.
  // Voucher Type Wise tab
  GetGlByVoucherType: `${ApiPrefix}/GlAccess/GetGlByVoucherType`,
  UpdateGlByVoucherType: `${ApiPrefix}/GlAccess/UpdateGlByVoucherType`,
  // Role Wise tab
  GetGlByVoucherTypeForRole: `${ApiPrefix}/GlAccess/GetGlByVoucherTypeForRole`,
  UpdateGlByVoucherTypeForRole: `${ApiPrefix}/GlAccess/UpdateGlByVoucherTypeForRole`,
  // User Wise tab
  GetGlByRoleForUser: `${ApiPrefix}/GlAccess/GetGlByRoleForUser`,
  UpdateGlByRoleForUser: `${ApiPrefix}/GlAccess/UpdateGlByRoleForUser`,
  // Shared by the Role Wise and User Wise tabs - whether a voucher type has
  // any GL mapped to it at all, gating the Role/User fields on both.
  HasGlMappedForVoucherType: `${ApiPrefix}/GlAccess/HasGlMappedForVoucherType`,

  //-------------------------------- Dimension Setup --------------------------------
  GetCompanyDimensions: `${ApiPrefix}/CompanyDimensions/GetAll`,
  AddCompanyDimensions: `${ApiPrefix}/CompanyDimensions/Add`,
  UpdateCompanyDimensions: `${ApiPrefix}/CompanyDimensions/Update`,
  DeleteCompanyDimensions: `${ApiPrefix}/CompanyDimensions/Delete`,
  CompanyDimensions_DD: `${ApiPrefix}/CompanyDimensions/DropdownForDimensions`,

  //-------------------------------- Dimension Item --------------------------------
  GetCompanyDimensionsItems: `${ApiPrefix}/CompanyDimensionItems/GetAll`,
  AddCompanyDimensionsItems: `${ApiPrefix}/CompanyDimensionItems/Add`,
  UpdateCompanyDimensionsItems: `${ApiPrefix}/CompanyDimensionItems/Update`,
  DeleteCompanyDimensionsItems: `${ApiPrefix}/CompanyDimensionItems/Delete`,
  CompanyDimensionsItems_DD: `${ApiPrefix}/CompanyDimensionItems/DropdownForDimensionItems`,
  CompanyDimensionItemsMapping: `${ApiPrefix}/CompanyDimensionItems/CompanyDimensionItemsMapping`,

  //-------------------------------- Party Setup --------------------------------
  Control_Acc_DD: `${ApiPrefix}/ChartofAccount/DropdownForControlAccount`,
  PartyTypewiseReconGLMapping: `${ApiPrefix}/ChartofAccount/PartyTypewiseReconGLMapping`,
  PartyTypewiseChartOfAccounts: `${ApiPrefix}/ChartofAccount/PartyTypewiseChartOfAccounts`,

  //-------------------------------- Lock Date --------------------------------
  GetMonthWiseGLLock: `${ApiPrefix}/MonthWiseGLLock/GetAll`,
  AddMonthWiseGLLock: `${ApiPrefix}/MonthWiseGLLock/BulkAdd`,
  UpdateMonthWiseGLLock: `${ApiPrefix}/MonthWiseGLLock/UpdateLockDate`,
  SendEmail: `${ApiPrefix}/MonthWiseGLLock/SendEmail`,
  HistoryById: `${ApiPrefix}/MonthWiseGLLock/HistoryById`,
  UpdateMailApproved: `${ApiPrefix}/MonthWiseGLLock/UpdateMailApproved`,

  //-------------------------------- Dashboard --------------------------------
  DashboardFinancialSummary: `${ApiPrefix}/Dashboard/GetFinancialSummary`,
  DashboardRevenueVsExpense: `${ApiPrefix}/Dashboard/GetRevenueVSExpenseSummary`,
  DashboardProfitAndLoss: `${ApiPrefix}/Dashboard/GetProfitAndLossSummary`,
  DashboardExpenseBreakdown: `${ApiPrefix}/Dashboard/GetExpenseBreakdown`,
  DashboardUnpostedTransactionCount: `${ApiPrefix}/Dashboard/GetUnpostedTransactionCount`,

  //-------------------------------- Data Upload --------------------------------
  GetColumnHeader: `${ApiPrefix}/DataUpload/GetColumnHeader`, // post (multipart, ?fileId=)
  SaveColumnMapping: `${ApiPrefix}/DataUpload/columnMappingOrderSave`, // post

  //-------------------------------- Product --------------------------------
  // Server-side search for the requisition detail rows' product picker
  // (moved here from the requisition service 2026-11-19).
  // GET ?Keyword=(1-100 chars)&PageNumber=(>=1)&PageSize=(1-50)
  PRODUCT_SEARCH: `${ApiPrefix}/Product/Search`
};

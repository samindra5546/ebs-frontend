# API Endpoint Inventory

> **Last checked against the source: 2026-09-08** (commit `25875261f`)  
> Sections 1-4 are generated from each module's endpoint-constants file. Sections 5-9 are hand-maintained - see [Keeping this current](#keeping-this-current).

Every axios/react-query call site in `src/`, cross-referenced against its axios instance and base URL (`src/constants/ServerEndpoints.js`, `src/constants/prodVariables.js`, and each module's own axiosInstance/QueryClient).

## Methodology

- **Accounting / Asset Management / Requisition** each have ONE centralized endpoint-constants file, listed verbatim below with their KEY names.
- **Purchase & Inventory** has no file of its own - it uses the Accounting base URL and `accountingQueryClient` directly.
- **Security (Auth)** and **Admin Panel** have NO centralized endpoint file - paths are hardcoded inline per page/hook, so they are listed as raw paths with no KEY name.
- Paths shown are **fully resolved**: the module's own `ApiPrefix` and base-URL constants are substituted, so what appears here is the real request path.
- `${...}` that remains is a genuine runtime placeholder (path or query param), shown exactly as it appears in source.

| Module | Endpoints | Source file |
|---|---:|---|
| Accounting | 474 | `src/accounting/api/endpoints.js` |
| Asset Management | 27 | `src/assetManagement/api/endPoint.js` |
| Requisition | 32 | `src/requisition/api/endpoints.js` |
| **Total (centralized)** | **533** | |

---

## 1. Accounting

**Base URL:** `http://10.70.57.91:4001`  
**Note:** src/constants/prodVariables.js: PROD_ACCOUNTING_BASE_URL  
**Axios instance:** `accountingAxiosInstance (src/accounting/utils/accountingAxiosInstance.js)`  
**Source file:** `src/accounting/api/endpoints.js`

| # | Key | Path |
|---:|---|---|
| 1 | `GetDropdownForUsers` | `api/User/DropdownForUsers` |
| 2 | `GetFirstActiveFiscalYear` | `api/FinancialYear/GetFirstActiveFinancialYear` |
| 3 | `GetAllFiscalYear` | `api/FinancialYear/GetAll?` |
| 4 | `AddFiscalYear` | `api/FinancialYear/Add` |
| 5 | `UpdateFiscalYear` | `api/FinancialYear/Update` |
| 6 | `GetSingleFiscalYear` | `api/FinancialYear/Get/` |
| 7 | `FiscalYearDropdown` | `api/FinancialYear/DropdownForFinancialYears` |
| 8 | `DeleteFiscalYear` | `api/FinancialYear/Delete` |
| 9 | `IsActive` | `api/FinancialYear/CanActiveFinancialYear` |
| 10 | `GlCode` | `api/ChartofAccount/GetByGLCode` |
| 11 | `GetGlForVoucherEntry` | `api/ChartofAccount/GetGlForVoucherEntry` |
| 12 | `GetLastYear` | `api/FinancialYear/GetLastFinancialYear` |
| 13 | `GetAllRetainedGL` | `api/FinancialYear/GetAllRetainedGL` |
| 14 | `FinancialYearForReopen` | `api/FinancialYear/FinancialYearForReopen` |
| 15 | `GetFinancialYearByDate` | `api/FinancialYear/GetFinancialYearByDate` |
| 16 | `AddWeekend` | `api/WeekEnd/Add` |
| 17 | `getallWeekend` | `api/WeekEnd/GetAll?` |
| 18 | `UpdateWeekend` | `api/WeekEnd/Update` |
| 19 | `getupDeleteWeekend` | `api/WeekEnd/Delete` |
| 20 | `getByIdeWeekend` | `api/WeekEnd/Get` |
| 21 | `GetDropdownForAccTypes` | `api/ChartOfParentAccount/DropdownForAccTypes` |
| 22 | `GetAllChartOfParentAccount` | `api/ChartOfParentAccount/GetAll` |
| 23 | `GetChartOfParentAccountTree` | `api/ChartOfParentAccount/GetChartOfParentAccountTree` |
| 24 | `GetParentGlById` | `api/ChartOfParentAccount/Get` |
| 25 | `ChartOfParentAccountGetByGLCodeAndTypeId` | `api/ChartOfParentAccount/GetByGLCodeAndTypeId` |
| 26 | `AddChartOfParentAccount` | `api/ChartOfParentAccount/Add` |
| 27 | `DeleteChartOfParentAccount` | `api/ChartOfParentAccount/Delete` |
| 28 | `UpdateChartOfParentAccount` | `api/ChartOfParentAccount/Update` |
| 29 | `GetDropdownForCFSParentDetails` | `api/CFSParentDetails/GetDropdownForCFSParentDetails` |
| 30 | `GetActualSubGLCode` | `api/ChartofAccount/GetActualSubGLCode/` |
| 31 | `AddChartOfAccount` | `api/ChartofAccount/Add` |
| 32 | `DeleteChartOfAccount` | `api/ChartofAccount/Delete` |
| 33 | `GetChartOfAccountById` | `api/ChartofAccount/Get` |
| 34 | `UpdateChartOfAccount` | `api/ChartofAccount/Update` |
| 35 | `GetAllHolidayYear` | `api/YearlyHoliday/GetAll?` |
| 36 | `GetSingleHolidayYear` | `api/YearlyHoliday/Get/` |
| 37 | `UpdateHolidayYear` | `api/YearlyHoliday/Update` |
| 38 | `AddHolidayYear` | `api/YearlyHoliday/Add` |
| 39 | `DeleteHolidayYear` | `api/YearlyHoliday/Delete` |
| 40 | `GetHolidayYearById` | `api/YearlyHoliday/GetByFinancialYearId/` |
| 41 | `AddPeriod` | `api/Period/Add` |
| 42 | `getAllPeriod` | `api/Period/GetAll?` |
| 43 | `updatePeriod` | `api/Period/Update` |
| 44 | `deletePeriod` | `api/Period/Delete` |
| 45 | `GetByFinancialYearId` | `api/Period/GetByFinancialYearId` |
| 46 | `AddCurrency` | `api/CurrencyInformation/Add` |
| 47 | `getallCurrency` | `api/CurrencyInformation/GetAll?` |
| 48 | `UpdateCurrency` | `api/CurrencyInformation/Update` |
| 49 | `getDeleteCurrency` | `api/CurrencyInformation/Delete` |
| 50 | `GetDropdownForGlobalCurrencies` | `api/CurrencyInformation/GetDropdownForGlobalCurrencies` |
| 51 | `AddCompany` | `api/CompanyInformation/Add` |
| 52 | `getallCompany` | `api/CompanyInformation/GetAll` |
| 53 | `getallCompanyPublic` | `api/CompanyInformation/GetAllPublic` |
| 54 | `UpdateCompany` | `api/CompanyInformation/Update` |
| 55 | `IsModuleWiseTransactionDetailsExist` | `api/Transaction/IsModuleWiseTransactionDetailsExist` |
| 56 | `GetGlSetting` | `api/SettingConfiguration/GlSetting` |
| 57 | `UpdateGlSetting` | `api/SettingConfiguration/GlSetting` |
| 58 | `GetAmountSeparatorDropdown` | `api/SettingConfiguration/AmountSeparatorDropdown` |
| 59 | `GetAmountSeparator` | `api/SettingConfiguration/AmountSeparator` |
| 60 | `PatchAmountSeparator` | `api/SettingConfiguration/AmountSeparator` |
| 61 | `VoucherPostingModeDropdown` | `api/SettingConfiguration/VoucherPostingModeDropdown` |
| 62 | `GetVoucherPostingMode` | `api/SettingConfiguration/VoucherPostingMode` |
| 63 | `PatchVoucherPostingMode` | `api/SettingConfiguration/VoucherPostingMode` |
| 64 | `VoucherNumberFormatDropdown` | `api/SettingConfiguration/VoucherDateFormatDropdown` |
| 65 | `GetVoucherNumberFormat` | `api/SettingConfiguration/VoucherNumberFormat` |
| 66 | `PatchVoucherNumberFormat` | `api/SettingConfiguration/VoucherNumberFormat` |
| 67 | `AddCurrencyRate` | `api/CurrencyRateInformation/Add` |
| 68 | `DropdownForCurrency` | `api/CurrencyInformation/GetDropdownForCurrency` |
| 69 | `GetallCurrencyRate` | `api/CurrencyRateInformation/GetAll?` |
| 70 | `GetConversionRate` | `api/CurrencyRateInformation/GetConversionRate` |
| 71 | `GetBranchesByGLId` | `api/Branch/GetUnmappedBranches` |
| 72 | `GetValidTransactionDate` | `api/ValidTransactionDate/GetValidTransactionDate` |
| 73 | `GetByGLCodeForGLMapping` | `api/ChartofAccount/GetByGLCodeForGLMapping` |
| 74 | `GetBranchesForConsolidateAccount` | `api/Branch/GetBranchesForConsolidateAccount` |
| 75 | `GetGLListForBranch` | `api/Branch/GetGLListForBranch` |
| 76 | `AddGlCodeMapping` | `api/ChartofAccount/GLCodeMappingAdd` |
| 77 | `MultiGLCodeMappingByBranch` | `api/ChartofAccount/MultiGLCodeMappingByBranch` |
| 78 | `GetAllBranchWisePolicy` | `api/PolicyRule/GetAll?` |
| 79 | `getPolicyId` | `api/PolicyRule/Get` |
| 80 | `getDeletePolicy` | `api/PolicyRule/Delete` |
| 81 | `DropdownForBranch` | `api/Branch/DropdownForBranch` |
| 82 | `UpdatePolicy` | `api/PolicyRule/Update` |
| 83 | `policyDropdown` | `api/PolicyRule/DropdownForPolicyRule` |
| 84 | `GetChartOfAccountTree` | `api/ChartofAccount/GetChartOfAccountTree` |
| 85 | `GetChartOfAccount_subGL` | `api/ChartofAccount/GetChartOfAccounts` |
| 86 | `GetChartOfAccountForSearching` | `api/ChartofAccount/ChartOfAccountForSearching` |
| 87 | `DropdownForAccount` | `api/ChartofAccount/DropdownForAccountCategory` |
| 88 | `AddCashFlowParentDetails` | `api/CFSParentDetails/Add` |
| 89 | `UpdateCashFlowParentDetails` | `api/CFSParentDetails/Update` |
| 90 | `GetAllCSFParentDetails` | `api/CFSParentDetails/GetAll?` |
| 91 | `GetOneCFSParentDetail` | `api/CFSParentDetails/Get` |
| 92 | `DeleteOneCFSParentDetail` | `api/CFSParentDetails/Delete` |
| 93 | `GetAllCaptions` | `api/CashFlowCaption/GetAll` |
| 94 | `AddCaptions` | `api/CashFlowCaption/Add` |
| 95 | `UpdateCaptions` | `api/CashFlowCaption/Update` |
| 96 | `DeleteCaptions` | `api/CashFlowCaption/Delete` |
| 97 | `GetCaptionParent` | `api/CashFlowCaption/DropdownForCashFlowCaptions` |
| 98 | `AddMappedCOA_CFS` | `api/CaptionAndChartOfAccountMap/Add` |
| 99 | `GetMappedCOA_CFS` | `api/CaptionAndChartOfAccountMap/GetCashFlowCaptionsMappedData` |
| 100 | `GetPeriodID` | `api/Period/periodByTransDate` |
| 101 | `AddTransaction` | `api/Transaction/Add` |
| 102 | `create_voucher_attachment__url` | `api/Transaction/AddVoucherAttachments` |
| 103 | `update_voucher_attachment__url` | `api/Transaction/UpdateVoucherAttachments` |
| 104 | `uploadMultiVoucherAttachments` | `api/Transaction/UploadVoucherAttachments` |
| 105 | `GetAllTransaction` | `api/Transaction/GetAll?` |
| 106 | `GetTransactionLog` | `api/Transaction/GetAuditTransactionLogs` |
| 107 | `GetAllReviewTransaction` | `api/Transaction/GetAllReviewList?` |
| 108 | `PostTransaction` | `api/Transaction/VoucherPosting` |
| 109 | `RejectVoucher` | `api/Transaction/RejectVoucher` |
| 110 | `RejectVoucherComment` | `api/Transaction/RejectVoucherComment` |
| 111 | `ApproveVoucher` | `api/Transaction/ApproveVoucher` |
| 112 | `ProcessReversedVoucher` | `api/Transaction/ProcessReversedVoucher` |
| 113 | `ToggleIgnore` | `api/Transaction/ToggleIgnore` |
| 114 | `BulkDelete` | `api/Transaction/BulkDeleteUnpostedTransactions` |
| 115 | `UpdatePostedTransaction` | `api/Transaction/UpdatePostedVoucher` |
| 116 | `FinancialDateTransaction` | `api/FinancialYear/GetFinancialYearInfo` |
| 117 | `GetPostedList` | `api/Transaction/GetAllPostedVoucher?` |
| 118 | `GetTransactionNo` | `api/Transaction/GetVoucherByTransactionNo` |
| 119 | `get_requisition_dropdown__url` | `api/Requisition/DropdownForApprovedRequisition` |
| 120 | `PostSingleOrMultipleBatch` | `api/Transaction/BatchWiseVoucherPosting` |
| 121 | `GetBatchList` | `api/Transaction/GetAllBatchCode` |
| 122 | `PostMultipleVouchers` | `api/Transaction/ModuleWiseTransactionMultipleAdd` |
| 123 | `DeleteSingleOrMultipleBatches` | `api/Transaction/DeleteBatchWiseUnpostedTransactions` |
| 124 | `DropDownListAccountingTemplate` | `api/AccountingTemplate/DropdownForAccTemplate` |
| 125 | `GetAccountingTemplateById` | `api/AccountingTemplate/GetByAccTemplateId?` |
| 126 | `GetPrePostingTransactionById` | `api/Transaction/GetPrePostingTransaction` |
| 127 | `AddAccountingTemplate` | `api/AccountingTemplate/Add` |
| 128 | `UpdateAccountingTemplate` | `api/AccountingTemplate/Update` |
| 129 | `AddVoucherReview` | `api/Transaction/ReviewVoucher` |
| 130 | `GetPostedTransactionById` | `api/Transaction/GetPostedTransaction` |
| 131 | `DeleteUnPostedVoucherById` | `api/Transaction/DeleteUnPostedVoucher` |
| 132 | `GetModuleWiseTransactionById` | `api/Transaction/GetModuleWiseTransactionById` |
| 133 | `GetModuleWiseTransactionByIds` | `api/Transaction/GetModuleWiseTransactionByIds` |
| 134 | `ModuleWiseTransactionUpdate` | `api/Transaction/ModuleWiseTransactionUpdate` |
| 135 | `ModuleWiseTransactionReport` | `api/Transaction/GetModuleWiseTransaction` |
| 136 | `BranchExport` | `api/Branch/ExportExcel` |
| 137 | `CurrencyExport` | `api/CurrencyInformation/ExportExcel` |
| 138 | `FinancialExport` | `api/FinancialYear/ExportExcel` |
| 139 | `ExportExcelForTransactionReport` | `api/Transaction/ModuleWiseTransactionWithDetailsExportExcel` |
| 140 | `AllTransactionExport` | `api/Transaction/ModuleWiseTransactionExportExcel` |
| 141 | `AllReviewExport` | `api/Transaction/GetAllReviewExportExcel` |
| 142 | `PostedVoucherExport` | `api/Transaction/PostedVoucherExportExcel` |
| 143 | `WeekendExport` | `api/WeekEnd/ExportExcel` |
| 144 | `HolidayExport` | `api/YearlyHoliday/ExportExcel` |
| 145 | `PolicyExport` | `api/PolicyRule/ExportExcel` |
| 146 | `CashFlowExport` | `api/CFSParentDetails/ExportExcel` |
| 147 | `get_all_financial_report_caption__api` | `api/FinancialReportCaption/GetAll` |
| 148 | `create_financial_report_caption__api` | `api/FinancialReportCaption/Add` |
| 149 | `update_financial_report_caption__api` | `api/FinancialReportCaption/Update` |
| 150 | `get_by_id_financial_report_caption__api` | `api/FinancialReportCaption/Get` |
| 151 | `delete_financial_report_caption__api` | `api/FinancialReportCaption/Delete` |
| 152 | `fcr_dropdown_for_report_type__api` | `api/FinancialReportCaption/DropdownForReportType` |
| 153 | `frc_dropdown_for_captions__api` | `api/FinancialReportCaption/DropdownForCaptions` |
| 154 | `GetInitialDataByParentId` | `api/FinancialReportCaption/GetInitialDataByParentId` |
| 155 | `GetFinancialReportMappedData` | `api/FinancialReportMap/GetFinancialReportMappedData` |
| 156 | `AddFinancialReportMappedData` | `api/FinancialReportMap/Add` |
| 157 | `GetDropdownForArithmeticOperation` | `api/FinancialReportMap/GetDropdownForArithmeticOperation` |
| 158 | `GetDropdownForMapWith` | `api/FinancialReportMap/GetDropdownForMapWith` |
| 159 | `GetCashFlowReport` | `api/Report/CashFlow` |
| 160 | `GetTrialBalance` | `api/Report/TrialBalanceDetails` |
| 161 | `GetTrialBalanceDetails` | `api/Report/TrialBalanceDetailsWithMeta` |
| 162 | `GetIncomeStatementReport` | `api/Report/IncomeStatement` |
| 163 | `GetBalanceSheetReport` | `api/Report/BalanceSheet` |
| 164 | `GetBalanceSheetMonthWiseDetails` | `api/Report/BalanceSheetMonthWiseDetails` |
| 165 | `GetIncomeStatementMonthWiseDetails` | `api/Report/IncomeStatementMonthWiseDetails` |
| 166 | `GetTransactionReport` | `api/Transaction/GetModuleWiseTransactionDetails` |
| 167 | `GetPaymentReceipt` | `api/Report/PaymentReceipt` |
| 168 | `GetLedgerReports` | `api/Report/Ledger` |
| 169 | `GetLedgerReportSummary` | `api/Report/LedgerSummary` |
| 170 | `GetCustomerLedgerReport` | `api/Report/CustomerPostedInvoiceLedger` |
| 171 | `GetSupplierLedgerReport` | `api/Report/SupplierPostedInvoiceLedger` |
| 172 | `GetBankLedgerReport` | `api/Report/BankPostedInvoiceLedger` |
| 173 | `CustomizedIncomeStatement` | `api/Report/CustomizedIncomeStatement` |
| 174 | `CustomizedBalanceSheet` | `api/Report/CustomizedBalanceSheet` |
| 175 | `CustomizedCashFlow` | `api/Report/CustomizedCashFlow` |
| 176 | `GetCustomerWiseBalance` | `api/Report/CustomerWiseBalance` |
| 177 | `GetSupplierWiseBalance` | `api/Report/SupplierWiseBalance` |
| 178 | `GetEmployeeWiseBalance` | `api/Report/EmployeeWiseBalance` |
| 179 | `ReconGlWiseBalance` | `api/Report/ReconGlWiseBalance` |
| 180 | `ReconGlWiseBalanceExcel` | `api/Report/ReconGlWiseBalanceExcel` |
| 181 | `GetDayOpenClose` | `api/ValidTransactionDate/GetDayOpenClose?` |
| 182 | `PostDayOpenClose` | `api/ValidTransactionDate/DayOpenClose` |
| 183 | `GetAllOpenCloseDate` | `api/ValidTransactionDate/GetAllTransactionDates` |
| 184 | `CALC_YEAR_CLOSE` | `api/Transaction/CalculateYearClose` |
| 185 | `CALC_YEAR_REOPEN` | `api/Transaction/CalculateYearReopen` |
| 186 | `CONF_YEAR_CLOSE` | `api/Transaction/ConfirmYearClose` |
| 187 | `CONF_YEAR_REOPEN` | `api/Transaction/ConfirmYearReopen` |
| 188 | `DELETE_TNX_REV_ENTRY` | `api/Transaction/DeleteTransactionReverseEntry` |
| 189 | `GET_ALL_MAPPING_API` | `api/Mapping/GetAll?` |
| 190 | `ADD_VOUCHER_PARTICULAR_GL_MAP_API` | `api/Mapping/AddMap` |
| 191 | `ADD_PARTICULAR_GL_CREATE_AND_MAP_API` | `api/Mapping/Add` |
| 192 | `DEL_VOUCHER_PARTICULAR_GL_MAP_API` | `api/Mapping/Delete` |
| 193 | `UPDATE_VOUCHER_PARTICULAR_GL_MAP_API` | `api/Mapping/UpdateMap` |
| 194 | `ALL_INTEGRATED_DATA` | `api/Mapping/GetIntegratedData` |
| 195 | `COMMON_COA_MAP_EXPORT_API` | `api/` |
| 196 | `SUPPLIER_COA_MAP_EXPORT_API` | `api/` |
| 197 | `GET_VOUCHER_WISE_PARTICULAR_MAP_API` | `api/Mapping/GetAllVoucherTypeandParticularMap?` |
| 198 | `VOUCHER_WISE_PARTICULAR_MAP_EXPORT_API` | `api/` |
| 199 | `CHART_OF_PARENT_ACCOUNT_MAP_EXPORT_API` | `api/` |
| 200 | `DROPDOWN_FOR_OPERATIONS_MAP_API` | `api/Mapping/DropdownForOperations` |
| 201 | `DROPDOWN_FOR_VOUCHER_PARTICULARS_MAP_API` | `api/Mapping/DropdownForVoucherParticulars` |
| 202 | `DROPDOWN_FOR_VOUCHER_TYPES_MAP_API` | `api/Mapping/DropdownForVoucherTypes` |
| 203 | `GET_CPA_PARTICULAR_API` | `api/Mapping/GetChartOfParentAccountAndParticular` |
| 204 | `ADD_BANK` | `api/Bank/Add` |
| 205 | `BANK_LIST` | `api/Bank/GetAll` |
| 206 | `UPDATE_BANK` | `api/Bank/Update` |
| 207 | `DEL_BANK` | `api/Bank/Delete` |
| 208 | `DROPDOWN_BANK` | `api/Bank/DropdownForBank` |
| 209 | `EXCEL_BANK` | `api/Bank/ExportExcel` |
| 210 | `ADD_BANK_ACCOUNT` | `api/BankAccount/Add` |
| 211 | `BANK_ACCOUNT_LIST` | `api/BankAccount/GetAll` |
| 212 | `BANK_ACCOUNT_ID` | `api/BankAccount/Get` |
| 213 | `UPDATE_BANK_ACCOUNT` | `api/BankAccount/Update` |
| 214 | `DEL_BANK_ACCOUNT` | `api/BankAccount/Delete` |
| 215 | `DROPDOWN_ACCOUNT_TYPES` | `api/BankAccount/DropdownForBankAccountTypes` |
| 216 | `DROPDOWN_ACCOUNT` | `api/BankAccount/DropdownForBankAccount` |
| 217 | `DROPDOWN_ACCOUNT_FOR` | `api/BankAccount/DropdownAccountFor` |
| 218 | `EXCEL_ACCOUNT` | `api/BankAccount/ExportExcel` |
| 219 | `ADD_BANK_BRANCH` | `api/BankBranch/Add` |
| 220 | `BANK_BRANCH_LIST` | `api/BankBranch/GetAll` |
| 221 | `BANK_BRANCH_ID` | `api/BankBranch/Get` |
| 222 | `UPDATE_BANK_BRANCH` | `api/BankBranch/Update` |
| 223 | `DEL_BANK_BRANCH` | `api/BankBranch/Delete` |
| 224 | `DROPDOWN_BANK_BRANCH` | `api/BankBranch/DropdownForBankBranch` |
| 225 | `EXCEL_BRANCH` | `api/BankBranch/ExportExcel` |
| 226 | `GATEWAY_DD` | `api/GatewayChannel/GetDropdownForGatewayChannels` |
| 227 | `GATEWAY_ACC_MAP_LIST` | `api/MapGatewayChannelWithBankAccounts/GetAll` |
| 228 | `ADD_GATEWAY_ACC_MAP` | `api/MapGatewayChannelWithBankAccounts/MapGatewayChannelWithBankAccount` |
| 229 | `DELETE_GATEWAY_ACC_MAP` | `api/MapGatewayChannelWithBankAccounts/Delete` |
| 230 | `UPDATE_GATEWAY_ACC_MAP` | `api/MapGatewayChannelWithBankAccounts/Update` |
| 231 | `ADD_GATEWAY` | `api/GatewayChannel/Add` |
| 232 | `UPDATE_GATEWAY` | `api/GatewayChannel/Update` |
| 233 | `DELETE_GATEWAY` | `api/GatewayChannel/Delete` |
| 234 | `GET_GATEWAY` | `api/GatewayChannel/GetAll` |
| 235 | `ADD_CHEQUE` | `api/ChequeManagement/Add` |
| 236 | `UPDATE_CHEQUE` | `api/ChequeManagement/Update` |
| 237 | `UPDATE_CHEQUE_STATUS` | `api/ChequeManagement/StatusUpdate` |
| 238 | `CHEQUE_LIST` | `api/ChequeManagement/GetAll` |
| 239 | `DROPDOWN_CHEQUE_STATUS` | `api/ChequeManagement/DropdownForChequeStatus` |
| 240 | `ADD_OPERATION` | `api/Operation/Add` |
| 241 | `OPERATION_LIST` | `api/Operation/GetAll` |
| 242 | `UPDATE_OPERATION` | `api/Operation/Update` |
| 243 | `DEL_OPERATION` | `api/Operation/Delete` |
| 244 | `PARTNER_GROUP_LIST` | `api/PartnerGroup/GetAll` |
| 245 | `ADD_PARTNER_GROUP` | `api/PartnerGroup/Add` |
| 246 | `UPDATE_PARTNER_GROUP` | `api/PartnerGroup/Update` |
| 247 | `DEL_PARTNER_GROUP` | `api/PartnerGroup/Delete` |
| 248 | `PARTNER_GROUP_DROPDOWN` | `api/PartnerGroup/DropdownForPartnerGroup` |
| 249 | `PARTNER_GROUP_GET_BY_ID` | `api/PartnerGroup/Get` |
| 250 | `DROPDOWN_OPERATION` | `api/Operation/DropdownForOperations` |
| 251 | `ADD_VOUCHER_TYPE` | `api/VoucherType/Add` |
| 252 | `VOUCHER_TYPE_LIST` | `api/VoucherType/GetAll` |
| 253 | `UPDATE_VOUCHER_TYPE` | `api/VoucherType/Update` |
| 254 | `DEL_VOUCHER_TYPE` | `api/VoucherType/Delete` |
| 255 | `DROPDOWN_VOUCHER_TYPE` | `api/VoucherType/DropdownForVoucherTypes` |
| 256 | `ADD_VOUCHER_PARTICULAR` | `api/VoucherParticular/Add` |
| 257 | `VOUCHER_PARTICULAR_LIST` | `api/VoucherParticular/GetAll` |
| 258 | `UPDATE_VOUCHER_PARTICULAR` | `api/VoucherParticular/Update` |
| 259 | `DEL_VOUCHER_PARTICULAR` | `api/VoucherParticular/Delete` |
| 260 | `DROPDOWN_VOUCHER_PARTICULAR` | `api/VoucherParticular/DropdownForVoucherParticular` |
| 261 | `GET_OPERATION_TYPE_MAP` | `api/VoucherTypeAndChartOfAccountMap/GetVoucherTypeAndChartOfAccountMaps` |
| 262 | `ADD_VOUCHER_TYPE_PARTICULAR` | `api/VoucherTypeAndParticularMap/Add` |
| 263 | `ADD_VOUCHER_TYPE_AND_CHART_OF_ACCOUNT_MAP` | `api/VoucherTypeAndChartOfAccountMap/Add` |
| 264 | `VOUCHER_TYPE_PARTICULAR_LIST` | `api/VoucherTypeAndParticularMap/GetAll` |
| 265 | `UPDATE_VOUCHER_TYPE_PARTICULAR` | `api/VoucherTypeAndParticularMap/Update` |
| 266 | `DEL_VOUCHER_TYPE_PARTICULAR` | `api/VoucherTypeAndParticularMap/Delete` |
| 267 | `GET_PROFIT_CENTERS` | `api/ProfitCenter/GetDropdownForProfitCenters` |
| 268 | `GET_DEPARTMENTS` | `api/DepartmentSetup/GetDropdownForDepartmentSetup` |
| 269 | `GET_FINANCIAL_CENTERS` | `api/FinancialCenter/GetDropdownForFinancialSetups` |
| 270 | `PARTICULAR_WISE_GL` | `api/ChartOfAccountAndParticularMap/GetChartOfAccountAndParticularMap` |
| 271 | `ADD_PARTICULAR_WISE_GL` | `api/ChartOfAccountAndParticularMap/AddMap` |
| 272 | `SET_ACC_CODE` | `api/ChartofAccount/UpdateCOACodes` |
| 273 | `CreateBranch` | `api/Branch/Add` |
| 274 | `UpdateBranch` | `api/Branch/Update` |
| 275 | `DeleteBranch` | `api/Branch/Delete` |
| 276 | `GetAllBranches` | `api/Branch/GetAll` |
| 277 | `CreateAirport` | `api/Airport/Add` |
| 278 | `UpdateAirport` | `api/Airport/Update` |
| 279 | `DeleteAirport` | `api/Airport/Delete` |
| 280 | `GetAllAirport` | `api/Airport/GetAll` |
| 281 | `ExportExcelAirport` | `api/Airport/ExportExcel` |
| 282 | `DropdownForAirport` | `api/Airport/DropdownForAirport` |
| 283 | `CreatePOS` | `api/POS/Add` |
| 284 | `UpdatePOS` | `api/POS/Update` |
| 285 | `DeletePOS` | `api/POS/Delete` |
| 286 | `GetAllPOS` | `api/POS/GetAll` |
| 287 | `ExportExcelPOS` | `api/POS/ExportExcel` |
| 288 | `DropdownForPOS` | `api/POS/DropdownForPOS` |
| 289 | `ADD_USER_BRANCH_LIST` | `api/UserBranch/Add` |
| 290 | `USER_BRANCH_LIST` | `api/UserBranch/GetAll` |
| 291 | `DEL_USER_BRANCH_LIST` | `api/UserBranch/Delete` |
| 292 | `UPDATE_USER_BRANCH_LIST` | `api/UserBranch/Update` |
| 293 | `USER_BRANCH_EXPORT` | `api/UserBranch/ExportExcel` |
| 294 | `BRANCH_BY_USER_ID` | `api/UserBranch/DropdownForUserBranch` |
| 295 | `BRANCH_USER_ROLE` | `api/UserBranch/UpsertMapping` |
| 296 | `get_all_posting_key__api` | `api/PostingKey/GetAll` |
| 297 | `create_posting_key__api` | `api/PostingKey/Add` |
| 298 | `update_posting_key__api` | `api/PostingKey/Update` |
| 299 | `get_posting_key__api` | `api/PostingKey/Get` |
| 300 | `delete_posting_key__api` | `api/PostingKey/Delete` |
| 301 | `get_all_spgl__api` | `api/GLIndicator/GetAll` |
| 302 | `create_spgl__api` | `api/GLIndicator/Add` |
| 303 | `update_spgl__api` | `api/GLIndicator/Update` |
| 304 | `get_spgl__api` | `api/GLIndicator/Get` |
| 305 | `delete_spgl__api` | `api/GLIndicator/Delete` |
| 306 | `get_all_voucher_category__api` | `api/VoucherCategory/GetAll` |
| 307 | `get_voucher_category__api` | `api/VoucherCategory/Get` |
| 308 | `create_voucher_category__api` | `api/VoucherCategory/Add` |
| 309 | `update_voucher_category__api` | `api/VoucherCategory/Update` |
| 310 | `delete_voucher_category__api` | `api/VoucherCategory/Delete` |
| 311 | `get_all_account_category__api` | `api/AccountCategory/GetAll` |
| 312 | `get_account_category__api` | `api/AccountCategory/Get` |
| 313 | `create_account_category__api` | `api/AccountCategory/Add` |
| 314 | `update_account_category__api` | `api/AccountCategory/Update` |
| 315 | `delete_account_category__api` | `api/AccountCategory/Delete` |
| 316 | `get_all_group_wise_customer_code_range__api` | `api/GroupWiseCustomerCodeRange/GetAll` |
| 317 | `get_group_wise_customer_code_range__api` | `api/GroupWiseCustomerCodeRange/Get` |
| 318 | `create_group_wise_customer_code_range__api` | `api/GroupWiseCustomerCodeRange/Add` |
| 319 | `update_group_wise_customer_code_range__api` | `api/GroupWiseCustomerCodeRange/Update` |
| 320 | `delete_group_wise_customer_code_range__api` | `api/GroupWiseCustomerCodeRange/Delete` |
| 321 | `get_all_group_wise_supplier_code_range__api` | `api/GroupWiseSupplierCodeRange/GetAll` |
| 322 | `get_group_wise_supplier_code_range__api` | `api/GroupWiseSupplierCodeRange/Get` |
| 323 | `create_group_wise_supplier_code_range__api` | `api/GroupWiseSupplierCodeRange/Add` |
| 324 | `update_group_wise_supplier_code_range__api` | `api/GroupWiseSupplierCodeRange/Update` |
| 325 | `delete_group_wise_supplier_code_range__api` | `api/GroupWiseSupplierCodeRange/Delete` |
| 326 | `ADD_CONSUMER_USER` | `api/ApiConsumerWithUserMap/Add` |
| 327 | `CONSUMER_USER_LIST` | `api/ApiConsumerWithUserMap/GetAll` |
| 328 | `DEL_CONSUMER_USER` | `api/ApiConsumerWithUserMap/Delete` |
| 329 | `UPDATE_CONSUMER_USER` | `api/ApiConsumerWithUserMap/Update` |
| 330 | `SUBSIDIARY_DIGIT_SUM` | `api/ChartofAccount/GetSubsidiryDigitSuggation` |
| 331 | `GET_LIST_CUSTOMER` | `api/Customer/GetAll` |
| 332 | `ADD_CUSTOMER` | `api/Customer/Add` |
| 333 | `UPDATE_CUSTOMER` | `api/Customer/Update` |
| 334 | `DELETE_CUSTOMER` | `api/Customer/Delete` |
| 335 | `DOWNLOAD_CUSTOMER` | `api/Customer/GetAgentsExportExcel` |
| 336 | `CUSTOMER_GROUPS_DD` | `api/Customer/DropdownForGroups` |
| 337 | `CUSTOMER_DD` | `api/Customer/DropdownForCustomers` |
| 338 | `CUSTOMER_EXPORT` | `api/Customer/GetCustomersExportExcel` |
| 339 | `GET_LIST_EMPLOYEE` | `api/Employee/GetAll` |
| 340 | `GET_EMPLOYEE` | `api/Employee/Get` |
| 341 | `ADD_EMPLOYEE` | `api/Employee/Add` |
| 342 | `UPDATE_EMPLOYEE` | `api/Employee/Update` |
| 343 | `DELETE_EMPLOYEE` | `api/Employee/Delete` |
| 344 | `EMPLOYEE_DD` | `api/Employee/DropdownForEmployee` |
| 345 | `EMPLOYEE_RECON_GL_MAP` | `api/EmployeeReconGlMap/GetEmployeeReconGls` |
| 346 | `EMPLOYEE_RECON_GL_ADD` | `api/EmployeeReconGlMap/EmployeeReconGlMap` |
| 347 | `EMPLOYEE_RECON_GL_MAP_LIST` | `api/EmployeeReconGlMap/GetPaginatedReconGlMaps` |
| 348 | `CUSTOMER_RECON_GL_MAP` | `api/CustomerReconGlMap/GetCustomerReconGls` |
| 349 | `CUSTOMER_RECON_GL_ADD` | `api/CustomerReconGlMap/CustomerReconGlMap` |
| 350 | `CUSTOMER_RECON_GL_MAP_LIST` | `api/CustomerReconGlMap/GetPaginatedReconGlMaps` |
| 351 | `CUSTOMER_INDICATOR_LIST` | `api/CustomerReconGlMap/DropdownForCustomerWithReconGls` |
| 352 | `SUPPLIER_INDICATOR_LIST` | `api/SupplierReconGlMap/DropdownForSupplierWithReconGls` |
| 353 | `GET_LIST_SUPPLIER` | `api/Supplier/GetAll` |
| 354 | `ADD_SUPPLIER` | `api/Supplier/Add` |
| 355 | `UPDATE_SUPPLIER` | `api/Supplier/Update` |
| 356 | `DELETE_SUPPLIER` | `api/Supplier/Delete` |
| 357 | `DOWNLOAD_SUPPLIER` | `api/Supplier/GetSupplierExportExcel` |
| 358 | `SUPPLIER_GROUPS_DD` | `api/Supplier/GetDropdownForSupplierGroupType` |
| 359 | `SUPPLIER_DD` | `api/Supplier/GetDropdownForSupplier` |
| 360 | `SUPPLIER_RECON_GL_MAP` | `api/SupplierReconGlMap/GetSupplierReconGlMap` |
| 361 | `SUPPLIER_RECON_GL_MAP_LIST` | `api/SupplierReconGlMap/GetAll` |
| 362 | `SUPPLIER_RECON_GL_ADD` | `api/SupplierReconGlMap/MapSupplierAndReconGl` |
| 363 | `PAYMENT_TERMS_DD` | `api/CommonDropdown/GetDropdownForPaymentTerms` |
| 364 | `TAX_TYPE_DD` | `api/CommonDropdown/GetDropdownForWithholdingTaxTypes` |
| 365 | `TAX_CODE_DD` | `api/CommonDropdown/GetDropdownForWithholdingTaxCode` |
| 366 | `SP_CODE_DD` | `api/CommonDropdown/GetDropdownForReconChartOfAccounts` |
| 367 | `RECON_GL_FOR_DD` | `api/CommonDropdown/GetDropdownForReconGLFor` |
| 368 | `PERIODS_DD` | `api/CommonDropdown/GetDropdownForPeriods` |
| 369 | `POSTING_KEYS_DD` | `api/CommonDropdown/GetDropdownForPostingKeys` |
| 370 | `DOCUMENT_TYPES_DD` | `api/Transaction/DropdownForVoucherCategories` |
| 371 | `SERVICES_DD` | `api/CommonDropdown/GetDropdownForServices` |
| 372 | `DATA_SOURCES_DD` | `api/CommonDropdown/GetDropdownForDataSources` |
| 373 | `API_CONSUMER_DD` | `api/CommonDropdown/GetDropdownForApiConsumers` |
| 374 | `API_CONSUMER_TYPE_DD` | `api/CommonDropdown/GetDropdownForConsumerTypes` |
| 375 | `PURPOSE_DD` | `api/CommonDropdown/GetDropdownForPurpose` |
| 376 | `REF_DD` | `api/CommonDropdown/GetDropdownForVoucherReferenceNumber` |
| 377 | `Country_DD` | `api/CommonDropdown/GetDropdownForCountry` |
| 378 | `GetDropdownForBranchTypes` | `api/CommonDropdown/GetDropdownForBranchTypes` |
| 379 | `GetDropdownForPosTypes` | `api/CommonDropdown/GetDropdownForPosTypes` |
| 380 | `GetDropdownForAccountSubTypes` | `api/CommonDropdown/GetDropdownForAccountSubTypes` |
| 381 | `GetDropdownForRateTypes` | `api/CommonDropdown/GetDropdownForRateTypes` |
| 382 | `GetDropdownForAccountComboFormat` | `api/CommonDropdown/GetDropdownForAccountComboFormat` |
| 383 | `GetDropdownForCoaView` | `api/CommonDropdown/GetDropdownForCoaView` |
| 384 | `GET_ALL_SCH_LOGS` | `api/SchedulerLogs/GetAll` |
| 385 | `ExecuteTransaction` | `api/SchedulerLogs/ExecuteTransaction` |
| 386 | `TAB_DD` | `api/GenericEntity/GetDropdownForEntities` |
| 387 | `GET_TAB` | `api/GenericEntity/GetAll` |
| 388 | `GET_FUNC` | `api/GenericEntity/GetFunctionDefinitions` |
| 389 | `DELETE_TAB` | `api/GenericEntity/Delete` |
| 390 | `INSERT_INTO_TAB` | `api/GenericEntity/Add` |
| 391 | `UPDATE_TAB` | `api/GenericEntity/Update` |
| 392 | `getallProfitCenter` | `api/ProfitCenter/GetAll` |
| 393 | `AddProfitCenter` | `api/ProfitCenter/Add` |
| 394 | `UpdateProfitCenter` | `api/ProfitCenter/Update` |
| 395 | `DeleteProfitCenter` | `api/ProfitCenter/Delete` |
| 396 | `GetDropdownForProfitCenters` | `api/ProfitCenter/GetDropdownForProfitCenters` |
| 397 | `getallFinancialCenter` | `api/FinancialCenter/GetAll` |
| 398 | `AddFinancialCenter` | `api/FinancialCenter/Add` |
| 399 | `UpdateFinancialCenter` | `api/FinancialCenter/Update` |
| 400 | `DeleteFinancialCenter` | `api/FinancialCenter/Delete` |
| 401 | `GetDropdownForFinancialSetups` | `api/FinancialCenter/GetDropdownForFinancialSetups` |
| 402 | `getallBusinessCenter` | `api/BusinessCenter/GetAll` |
| 403 | `AddBusinessCenter` | `api/BusinessCenter/Add` |
| 404 | `UpdateBusinessCenter` | `api/BusinessCenter/Update` |
| 405 | `DeleteBusinessCenter` | `api/BusinessCenter/Delete` |
| 406 | `GetDropdownForBusinessCenters` | `api/BusinessCenter/GetDropdownForBusinessCenters` |
| 407 | `getallDepartment` | `api/DepartmentSetup/GetAll` |
| 408 | `AddDepartment` | `api/DepartmentSetup/Add` |
| 409 | `UpdateDepartment` | `api/DepartmentSetup/Update` |
| 410 | `DeleteDepartment` | `api/DepartmentSetup/Delete` |
| 411 | `GetDropdownForDepartmentSetup` | `api/DepartmentSetup/GetDropdownForDepartmentSetup` |
| 412 | `CENTER_CONFIGURATION_LIST` | `api/CenterConfigurationSetup/GetAll` |
| 413 | `ADD_CENTER_CONFIGURATION` | `api/CenterConfigurationSetup/Add` |
| 414 | `UPDATE_CENTER_CONFIGURATION` | `api/CenterConfigurationSetup/Update` |
| 415 | `DELETE_CENTER_CONFIGURATION` | `api/CenterConfigurationSetup/Delete` |
| 416 | `GET_CENTER_CONFIGURATION_BY_ID` | `api/CenterConfigurationSetup/Get` |
| 417 | `VOUCHER_TYPE_OPERATION_MAP_LIST` | `api/OperationVoucherTypeMap/GetAll` |
| 418 | `VOUCHER_TYPE_WISE_OPERATION` | `api/OperationVoucherTypeMap/VoucherTypeWiseOperations` |
| 419 | `OPERATION_WISE_VOUCHER_TYPE` | `api/OperationVoucherTypeMap/OperationWiseVoucherType` |
| 420 | `OPERATION_VOUCHER_TYPE_MAP_ADD` | `api/OperationVoucherTypeMap/Add` |
| 421 | `GET_ALL_BUDGET_HEAD` | `api/BudgetHead/GetAll` |
| 422 | `GET_ALL_BUDGET_GL_MAPPINGS` | `api/BudgetGLMapping/GetAllBudgetGlMaps` |
| 423 | `DROPDOWN_FOR_BUDGET_CATEGORY` | `api/CommonDropdown/GetDropdownForBudgetCategory` |
| 424 | `AddBudgetHead` | `api/BudgetHead/Add` |
| 425 | `UpdateBudgetHead` | `api/BudgetHead/Update` |
| 426 | `DeleteBudgetHead` | `api/BudgetHead/Delete` |
| 427 | `BUDGET_HEAD_DROPDOWN` | `api/BudgetHead/DropdownForBudgetHead` |
| 428 | `BUDGET_GL_MAPPINGS_BY_BUDGET_HEAD` | `api/BudgetGLMapping/GetBudgetGLMapByHeadId` |
| 429 | `ADD_BUDGET_GL_MAPPING` | `api/BudgetGLMapping/Add` |
| 430 | `GET_BUDGET_WISE_AMOUNT` | `api/BudgetHeadWiseAmount/GetBudgetWiseAmount` |
| 431 | `GET_ALL_BUDGET_WISE_AMOUNT` | `api/BudgetHeadWiseAmount/GetAllBudgetWiseAmount` |
| 432 | `ADD_BUDGET_WISE_AMOUNT` | `api/BudgetHeadWiseAmount/Add` |
| 433 | `FETCH_BUDGET_AMT` | `api/BudgetHeadWiseAmount/GetTotalBudgetAmount` |
| 434 | `GET_BUDGET_HEAD_DROPDOWN` | `api/BudgetHeadWiseAmount/GetBudgetHeadDropdown` |
| 435 | `DROPDOWN_FOR_BUDGET_HEAD` | `api/BudgetHead/DropdownForBudgetHead` |
| 436 | `GET_BUDGET_ALLOCATION_REPORT` | `api/BudgetHeadWiseAmount/GetBudgetAllocationReport` |
| 437 | `GET_BUDGET_VARIANCE_REPORT` | `api/BudgetHeadWiseAmount/GetBudgetVarianceDetailsReport` |
| 438 | `GetVoucherTypeWiseGlMap` | `api/VoucherTypeWiseGlMap/GetAll` |
| 439 | `GetVoucherTypeWiseGlMapUnMappedGl` | `api/VoucherTypeWiseGlMap/GetUnMappedGl` |
| 440 | `GetVoucherTypeWiseGlMapDelete` | `api/VoucherTypeWiseGlMap/Delete` |
| 441 | `GetVoucherTypeWiseGlMapAdd` | `api/VoucherTypeWiseGlMap/Add` |
| 442 | `GetVoucherTypeWiseGlMapUpdate` | `api/VoucherTypeWiseGlMap/Update` |
| 443 | `GetReleasedVersions` | `api/ReleaseVersion/GetAll` |
| 444 | `GetGlByVoucherType` | `api/GlAccess/GetGlByVoucherType` |
| 445 | `UpdateGlByVoucherType` | `api/GlAccess/UpdateGlByVoucherType` |
| 446 | `GetGlByVoucherTypeForRole` | `api/GlAccess/GetGlByVoucherTypeForRole` |
| 447 | `UpdateGlByVoucherTypeForRole` | `api/GlAccess/UpdateGlByVoucherTypeForRole` |
| 448 | `GetGlByRoleForUser` | `api/GlAccess/GetGlByRoleForUser` |
| 449 | `UpdateGlByRoleForUser` | `api/GlAccess/UpdateGlByRoleForUser` |
| 450 | `GetCompanyDimensions` | `api/CompanyDimensions/GetAll` |
| 451 | `AddCompanyDimensions` | `api/CompanyDimensions/Add` |
| 452 | `UpdateCompanyDimensions` | `api/CompanyDimensions/Update` |
| 453 | `DeleteCompanyDimensions` | `api/CompanyDimensions/Delete` |
| 454 | `CompanyDimensions_DD` | `api/CompanyDimensions/DropdownForDimensions` |
| 455 | `GetCompanyDimensionsItems` | `api/CompanyDimensionItems/GetAll` |
| 456 | `AddCompanyDimensionsItems` | `api/CompanyDimensionItems/Add` |
| 457 | `UpdateCompanyDimensionsItems` | `api/CompanyDimensionItems/Update` |
| 458 | `DeleteCompanyDimensionsItems` | `api/CompanyDimensionItems/Delete` |
| 459 | `CompanyDimensionsItems_DD` | `api/CompanyDimensionItems/DropdownForDimensionItems` |
| 460 | `CompanyDimensionItemsMapping` | `api/CompanyDimensionItems/CompanyDimensionItemsMapping` |
| 461 | `Control_Acc_DD` | `api/ChartofAccount/DropdownForControlAccount` |
| 462 | `PartyTypewiseReconGLMapping` | `api/ChartofAccount/PartyTypewiseReconGLMapping` |
| 463 | `PartyTypewiseChartOfAccounts` | `api/ChartofAccount/PartyTypewiseChartOfAccounts` |
| 464 | `GetMonthWiseGLLock` | `api/MonthWiseGLLock/GetAll` |
| 465 | `AddMonthWiseGLLock` | `api/MonthWiseGLLock/BulkAdd` |
| 466 | `UpdateMonthWiseGLLock` | `api/MonthWiseGLLock/UpdateLockDate` |
| 467 | `SendEmail` | `api/MonthWiseGLLock/SendEmail` |
| 468 | `HistoryById` | `api/MonthWiseGLLock/HistoryById` |
| 469 | `UpdateMailApproved` | `api/MonthWiseGLLock/UpdateMailApproved` |
| 470 | `DashboardFinancialSummary` | `api/Dashboard/GetFinancialSummary` |
| 471 | `DashboardRevenueVsExpense` | `api/Dashboard/GetRevenueVSExpenseSummary` |
| 472 | `DashboardProfitAndLoss` | `api/Dashboard/GetProfitAndLossSummary` |
| 473 | `DashboardExpenseBreakdown` | `api/Dashboard/GetExpenseBreakdown` |
| 474 | `DashboardUnpostedTransactionCount` | `api/Dashboard/GetUnpostedTransactionCount` |

## 2. Asset Management

**Base URL:** `http://10.70.57.91:4001`  
**Note:** SAME physical backend as Accounting today - separate constant/axios instance, see .env comment  
**Axios instance:** `assetManagementAxiosInstance (src/assetManagement/Utils/assetManagementAxiosInstance.js)`  
**Source file:** `src/assetManagement/api/endPoint.js`

| # | Key | Path |
|---:|---|---|
| 1 | `AssetGroup_Tree` | `api/AssetGroup/Tree` |
| 2 | `CreateAssetGroup_Tree` | `api/ChartofAccount/GetChartOfAccountAssetTree` |
| 3 | `ADD_ASSET_GROUP` | `api/AssetGroup/Add` |
| 4 | `DEL_ASSET_GROUP` | `api/AssetGroup/Delete` |
| 5 | `LIST` | `api/DepreciationRule/GetAll` |
| 6 | `ADD_DEPRECIATION_RULE` | `api/DepreciationRule/Add` |
| 7 | `POSTING_TYPE_DROPDOWN` | `api/DepreciationRule/PostingTypeDropdown` |
| 8 | `ASSET_GROUP_DROPDOWN` | `api/AssetGroup/Dropdown` |
| 9 | `ASSET_GROUP_GET` | `api/AssetGroup/Get` |
| 10 | `FINANCIAL_YEAR_DROPDOWN` | `api/FinancialYear/DropdownForFinancialYears` |
| 11 | `DEPRECIATION_METHOD_DROPDOWN` | `api/DepreciationMethod/DepreciationMethodDropdown` |
| 12 | `ASSET_REGISTRATION_LIST` | `api/AssetRegistration/GetAll` |
| 13 | `ASSET_REGISTRATION_REGISTER` | `api/AssetRegistration/Add` |
| 14 | `ASSET_REGISTRATION_GET` | `api/AssetRegistration/Get` |
| 15 | `ASSET_REGISTRATION_UPDATE` | `api/AssetRegistration/Update` |
| 16 | `ASSET_REGISTRATION_GET_ASSET_DETAIL_COST` | `api/AssetRegistration/GetAssetDetailCost` |
| 17 | `ASSET_REGISTRATION_SAVE_ASSET_DETAIL_COST` | `api/AssetRegistration/SaveAssetDetailCost` |
| 18 | `ASSET_REGISTRATION_ASSET_GROUP_DROPDOWN` | `api/AssetRegistration/AssetGroupDropdown` |
| 19 | `ASSET_REGISTRATION_GL_BY_GROUP` | `api/AssetRegistration/GetGlByAssetGroup` |
| 20 | `ASSET_REGISTRATION_DEPRECIATION_BY_GROUP` | `api/AssetRegistration/DepreciationByGroup` |
| 21 | `ASSET_REGISTRATION_PAYMENT_MODE_DROPDOWN` | `api/AssetRegistration/PaymentModeDropdown` |
| 22 | `SUPPLIER_DROPDOWN` | `api/Supplier/GetDropdownForSupplier` |
| 23 | `ASSET_DETAILS_REPORT_LIST` | `api/AssetDetailsReport` |
| 24 | `DEPRECIATION_SCHEDULER_SUMMARY` | `api/DepreciationScheduler/Summary` |
| 25 | `DEPRECIATION_SCHEDULER_RUN` | `api/DepreciationScheduler/Run` |
| 26 | `DEPRECIATION_SCHEDULER_SUBMIT` | `api/DepreciationScheduler/Submit` |
| 27 | `DEPRECIATION_SCHEDULER_RUN_HISTORY_LIST` | `api/DepreciationScheduler/GetAll` |

## 3. Purchase & Inventory

Uses the **Accounting** base URL and `accountingQueryClient` directly - it has no endpoint-constants file of its own, so its paths appear inline in its pages and hooks.

## 4. Requisition

**Base URL:** `http://10.70.57.91:4003`  
**Note:** src/constants/prodVariables.js  
**Axios instance:** `requisitionAPI (src/requisition/helpers/requisitionAPI.js)`  
**Source file:** `src/requisition/api/endpoints.js`

| # | Key | Path |
|---:|---|---|
| 1 | `GET_USER_DROPDOWN__URL` | `api/User/DropdownForUsers` |
| 2 | `GET_USER_BY_NAME` | `api/User/GetByUserName` |
| 3 | `GET_CURRENCY_INFORMATION_DROPDOWN__URL` | `api/CurrencyInformation/GetDropdownForCurrency` |
| 4 | `ADD_NEW_MAP` | `api/ApproverUser/Add` |
| 5 | `GET_ALL_MAP_LIST` | `api/ApproverUser/GetAll` |
| 6 | `UPDATE_MAP` | `api/ApproverUser/Update` |
| 7 | `DELETE_MAP` | `api/ApproverUser/Delete` |
| 8 | `GET_REQUISITION_TYPE_DROPDOWN__URL` | `api/requisition/DropdownForRequisitionTypes` |
| 9 | `GET_REQUISITION_PRIORITY_DROPDOWN__URL` | `api/requisition/DropdownForPriority` |
| 10 | `GET_REQUISITION_REPORT` | `api/requisition/RequisitionReport` |
| 11 | `GET_APPROVER_USERS` | `api/ApproverUser/GetDropdownForApprovers` |
| 12 | `GET_NOTIFY_TO_USERS` | `api/ApproverUser/GetDropdownForNotifiers` |
| 13 | `CREATE_REQUISITION__URL` | `api/requisition/Add` |
| 14 | `SEND_FOR_APPROVAL__URL` | `api/requisition/SendForApporval` |
| 15 | `GET_REQUISITION__URL` | `api/requisition/Get` |
| 16 | `GET_REQUISITION_DROPDOWN__URL` | `api/requisition/GetDropDownForRequisition` |
| 17 | `GET_REQUISITION_STATUS_DROPDOWN__URL` | `api/requisition/DropdownForStatusType` |
| 18 | `GET_ALL_REQUISITION__URL` | `api/requisition/GetAll` |
| 19 | `GET_DASHBOARD_STATUS_COUNT` | `api/requisition/GetRequistionStatusCount` |
| 20 | `UPDATE_REQUISITION__URL` | `api/requisition/Update` |
| 21 | `CREATE_REQUISITION_ATTACHMENT__URL` | `api/requisition/AddRequisitionAttachments` |
| 22 | `UPDATE_REQUISITION_ATTACHMENT__URL` | `api/requisition/UpdateRequisitionAttachments` |
| 23 | `APPROVE_STATUS_REQUISITION__URL` | `api/requisition/UpdateRequisitionStatus` |
| 24 | `CREATE_DEPARTMENT_URL` | `api/Department/Add` |
| 25 | `UPDATE_DEPARTMENT_URL` | `api/Department/Update` |
| 26 | `DELETE_DEPARTMENT_URL` | `api/Department/Delete` |
| 27 | `DEPARTMENT_LIST` | `api/Department/GetAll` |
| 28 | `GET_ATTACHMENT_BY_ID` | `api/requisition/GetAttachmentByRequisition` |
| 29 | `DROPDOWN_FOR_DEP` | `api/Department/DropdownForDepartments` |
| 30 | `DEPARTMENT_DOWNLOAD` | `api/Department/DepartmentExportExcel` |
| 31 | `DROPDOWN_FOR_UNIT` | `api/requisition/DropdownForUnit` |
| 32 | `DELETE_REQUISTION_DRAFTED` | `api/requisition/Delete` |

---

<!-- Sections 5-9 below are hand-maintained; the generator does not touch them. -->

```text
5. SECURITY / AUTH BASE URL  ->  http://10.70.57.91:4002
   (login, refresh token, users/roles/menus/modules/submodules RBAC, API consumers)
   Axios instances: securityAPI / encryptedSecurityAPI (src/security/helpers/) and
   authAxiosInstance (src/accounting/utils/authAxiosInstance.js - used in exactly ONE place
   in the whole codebase: accounting/pages/GLmodule/VoucherTypeWiseGLMapping.jsx, see 8.4)
   This is also the app's DEFAULT/root QueryClientProvider (src/index.jsx) - any bare
   `useQuery(['/api/...'])` call NOT inside a module-specific outlet (Accounting/Admin
   Panel/Asset Mgmt/Requisition) resolves here by default.
   NOTE: no centralized endpoints file exists for this module - every path below is
   hardcoded inline at its call site (page component or hook).
==========================================================================================
//api list (raw paths, no constant name exists in source)
 1. /api/ApiConsumer/Add
 2. /api/ApiConsumer/Delete
 3. /api/ApiConsumer/Get/${consumerId}
 4. /api/ApiConsumer/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}
 5. /api/ApiConsumer/GetApiKey
 6. /api/ApiConsumer/Update
 7. /api/Login/ChangeUserOwnPassword
 8. /api/Login/GetAuthenticatorQrCode
 9. /api/Login/UpdateUserAuthenticator
 10. /api/Login/UserLogout
 11. /api/Menu/Add
 12. /api/Menu/Delete
 13. /api/Menu/Get/${nodeId}
 14. /api/Menu/GetAll?SubmoduleId=${subModuleId}
 15. /api/Menu/GetUserWiseMenu?subModuleId=${subModuleId}
 16. /api/Menu/GetUserWiseMenu?submoduleId=${submoduleId}
 17. /api/Menu/Update
 18. /api/MenuAction/Add
 19. /api/MenuAction/Delete
 20. /api/MenuAction/Get/${menuActionId}
 21. /api/MenuAction/GetMenuActionList/${menu?.id}
 22. /api/MenuAction/GetMenuList/${subModuleId}
 23. /api/MenuAction/Update
 24. /api/Module/Add
 25. /api/Module/Delete
 26. /api/Module/DropdownForModules
 27. /api/Module/Get/${moduleId}
 28. /api/Module/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 29. /api/Module/Update
 30. /api/Role/Add
 31. /api/Role/Delete
 32. /api/Role/DropdownForRoles
 33. /api/Role/Get/${roleId}
 34. /api/Role/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 35. /api/Role/Update
 36. /api/RoleWiseMenu/GetAll?RoleId=${roleId}&SubmoduleId=${submoduleId}
 37. /api/RoleWiseMenu/GetAllMenuActionPermissionForUpdate?RoleId=${roleId}&SubModuleId=${submoduleId}
 38. /api/RoleWiseMenu/Save
 39. /api/RoleWiseMenu/UpdateMenuActionPermission
 40. /api/Submodule/Add
 41. /api/Submodule/Delete
 42. /api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}
 43. /api/Submodule/Get/${submoduleId}
 44. /api/Submodule/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 45. /api/Submodule/Update
 46. /api/User/Add
 47. /api/User/Delete
 48. /api/User/Get/${userId}
 49. /api/User/GetAll?UserNameOrEmail=${searchParam}&PageNumber=${page}&PageSize=${size}
 50. /api/User/ResetUserAuthenticatorByAdmin
 51. /api/User/ResetUserPasswordByAdmin
 52. /api/User/Update

 Also explicitly via encryptedSecurityAPI (payload-encrypted variant, same base URL):
  - api/Login/UserLogin           (common/pages/Auth/Login.jsx)
  - api/Login/UserLoginWithOtp    (common/pages/Auth/Login.jsx)
  - api/Login/UpdateUserPassword  (common/pages/Auth/ChangeDefaultPassword.jsx)
  - api/Login/RefreshToken        (utilities/tokenInterceptorInjection.js - the ACTIVE
                                    refresh-token call, wired into every axios instance's
                                    401 interceptor via tokenInterceptorInjection())
  - api/User/GetUserInfobyToken           (context/UserProvider.jsx, bare useQuery, ambient)
  - api/RoleWiseMenu/GetRoleWiseMenuPermission  (context/UserProvider.jsx, bare useQuery, ambient)
  - api/Module/DropdownForUserWiseModules       (context/MenuProvider.jsx, bare useQuery, ambient)
  - api/Submodule/DropdownForSubmodulesByUserAndModuleId/${parsedModuleId}  (context/MenuProvider.jsx)
  - api/Menu/GetUserWiseMenu?SubmoduleId=${parsedSubmoduleId}  (context/MenuProvider.jsx - 3rd
                                    casing variant of this endpoint, see section 8)

==========================================================================================
6. ADMIN PANEL BASE URL  ->  http://192.168.169.98:30001
   Axios instance: adminPanelAPI (src/adminPanel/helpers/adminPanelAPI.js)
   NOTE: no centralized endpoints file exists for this module - every path below is
   hardcoded inline at its call site. By far the largest surface area (160 files).
   Includes a few pages that physically live under src/security/pages/UserProfile/
   (UserNotification.jsx) but call adminPanelAPI directly, not the security backend -
   folded into this section, not section 5.
==========================================================================================
//api list (raw paths, no constant name exists in source)
 1. /api/Accounting/AccountingTransactionPostingRetry
 2. /api/Accounting/GetAllTransactionRequest?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&Status=${status}&ServiceId=${serviceId}
 3. /api/Advertisement/Add
 4. /api/Advertisement/Delete
 5. /api/Advertisement/Get/${advertisementId}
 6. /api/Advertisement/GetAll?PageSize=${size}&PageNumber=${page}
 7. /api/Advertisement/Update
 8. /api/Airline/Add
 9. /api/Airline/Delete
 10. /api/Airline/DropdownForAirlines
 11. /api/Airline/Get/${airlineId}
 12. /api/Airline/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}
 13. /api/Airline/Update
 14. /api/Airport/Add
 15. /api/Airport/DropdownForCitiesByCountryId/${countryId}
 16. /api/Airport/Get/${airportIdForUpdate}
 17. /api/Airport/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}
 18. /api/Airport/Update
 19. /api/AllTicket/GetInvoiceRegistryDetails/${bookingId}
 20. /api/AuditLog/GetAll?PageNumber=${page}&PageSize=${size}&${searchQuery}
 21. /api/AuditLog/GetAllPaymentGatewayRequest?PageNumber=${page}&PageSize=${size}&code=${searchParam}&service=${serviceCode}&status=${paymentStatus}
 22. /api/AuditLog/GetDropdownForTableName
 23. /api/B2CService/Add
 24. /api/B2CService/Delete
 25. /api/B2CService/Get/${b2cServiceId}
 26. /api/B2CService/GetAll?Name=${searchParam}
 27. /api/B2CService/Reorder
 28. /api/B2CService/Update
 29. /api/B2CUser/B2CUserGetAll?PageNumber=${page}&PageSize=${size}&${queryFilters}
 30. /api/B2CUser/GetB2CUserInformationById?UserId=${userId}
 31. /api/B2CUser/GetB2CUserInformationById?userId=${userId}
 32. /api/B2CUser/ResetPassword
 33. /api/B2CUser/UpdateB2CUserInfo
 34. /api/B2CUser/UpdateB2CUserStatus
 35. /api/Baggages/Add
 36. /api/Baggages/Delete
 37. /api/Baggages/Get/${baggageId}
 38. /api/Baggages/GetAll?PageNumber=${page}&PageSize=${size}
 39. /api/Baggages/Update
 40. /api/BankBinInfo/Add
 41. /api/BankBinInfo/BulkBankBinInfo
 42. /api/BankBinInfo/DownloadFormat
 43. /api/BankBinInfo/Get/${bankBinInfoId}
 44. /api/BankBinInfo/GetAll?bin=${searchParam}&PageNumber=${page}&PageSize=${size}
 45. /api/BankBinInfo/Update
 46. /api/BankInfo/Add
 47. /api/BankInfo/Get/${bankInfoId}
 48. /api/BankInfo/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 49. /api/BankInfo/Update
 50. /api/Banner/Add
 51. /api/Banner/Delete
 52. /api/Banner/Get/${bannerId}
 53. /api/Banner/GetAll
 54. /api/Banner/Reorder
 55. /api/Banner/Update
 56. /api/Basics/Add
 57. /api/Basics/Delete
 58. /api/Basics/Get/${titleSummaryId}
 59. /api/Basics/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}
 60. /api/Basics/Update
 61. /api/BlogPost/Add
 62. /api/BlogPost/Delete
 63. /api/BlogPost/Get/${blogIdForUpdate}
 64. /api/BlogPost/GetAll?HeaderName=${searchParam}&PageNumber=${page}&PageSize=${size}
 65. /api/BlogPost/Update
 66. /api/Booking/BookingTreeHistoryDetail/${ticketBookingId}
 67. /api/Branch/Add
 68. /api/Branch/Delete
 69. /api/Branch/Get/${branchId}
 70. /api/Branch/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 71. /api/Branch/Update
 72. /api/City/Add
 73. /api/City/Delete
 74. /api/City/Get/${cityId}
 75. /api/City/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 76. /api/City/Update
 77. /api/CommonDropdown/DropdownForAdvertisementLocation
 78. /api/CommonDropdown/DropdownForAirportWithCities?${handleAirportFlightTypeParams()}
 79. /api/CommonDropdown/DropdownForB2CServiceCode
 80. /api/CommonDropdown/DropdownForBankInfo
 81. /api/CommonDropdown/DropdownForBrandTypes
 82. /api/CommonDropdown/DropdownForCardCategoryTypes
 83. /api/CommonDropdown/DropdownForCardTypes
 84. /api/CommonDropdown/DropdownForEMIServiceCode
 85. /api/CommonDropdown/DropdownForFlightConnectionTypes
 86. /api/CommonDropdown/DropdownForFlightTypes
 87. /api/CommonDropdown/DropdownForGatewayChannels
 88. /api/CommonDropdown/DropdownForNotificationArea
 89. /api/CommonDropdown/DropdownForNotificationReceiver
 90. /api/CommonDropdown/DropdownForOtherPlatformTypes
 91. /api/CommonDropdown/DropdownForPaymentGatewayCardTypes
 92. /api/CommonDropdown/DropdownForPaymentGatewayChannels
 93. /api/CommonDropdown/DropdownForPaymentStatus
 94. /api/CommonDropdown/DropdownForPlatformTypes
 95. /api/CommonDropdown/DropdownForPointOfContacts
 96. /api/CommonDropdown/DropdownForPushNotificationTypes
 97. /api/CommonDropdown/DropdownForRoles
 98. /api/CommonDropdown/DropdownForTargetUsers
 99. /api/CommonDropdown/DropdownForUnits
 100. /api/CommonDropdown/GetDropdownForAllUsers
 101. /api/CommonDropdown/GetDropdownForCurrency
 102. /api/CommonDropdown/GetDropdownForGender
 103. /api/CommonDropdown/GetDropdownForTransactionPostingStatus
 104. /api/CommonDropdown/GetUserList
 105. /api/CommonSupplier/Add
 106. /api/CommonSupplier/Delete
 107. /api/CommonSupplier/DropdownForSuppliers
 108. /api/CommonSupplier/Get/${supplierIdForUpdate}
 109. /api/CommonSupplier/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}
 110. /api/CommonSupplier/Update
 111. /api/Company/AddUpdate
 112. /api/Company/DropdownForCompaniesByOrganizationId/${orgId}
 113. /api/Company/GetCompanyUpdated
 114. /api/Converter/JsonToXML
 115. /api/Country/Add
 116. /api/Country/Delete
 117. /api/Country/DropdownForCountries
 118. /api/Country/DropdownForNationality
 119. /api/Country/Get/${countryId}
 120. /api/Country/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 121. /api/Country/Update
 122. /api/CustomerReport/GetBookingById?BookingId=${bookingId}
 123. /api/CustomerReport/GetBookingList?UserId=${userId}&IsCurrent=${isCurrent}&PageNumber=${page}&PageSize=${size}
 124. /api/CustomerReport/GetTicketBookingList?UserId=${userId}&IsCurrent=${isCurrent}&PageNumber=${page}&PageSize=${size}
 125. /api/Dashboard/GetDashboardAppInstallInfo
 126. /api/Dashboard/GetDashboardBookingInfo
 127. /api/Dashboard/GetDashboardCustomerInfo
 128. /api/Dashboard/GetDashboardData
 129. /api/Dashboard/GetDashboardRevenueInfo
 130. /api/Dashboard/GetDashboardSearchInfo
 131. /api/Dashboard/GetDashboardTrafficBehaviorInfo
 132. /api/Dashboard/GetDashboardUserInfo
 133. /api/Dashboard/GetDashboardWebsiteTrafficInfo
 134. /api/EMIConfiguration/Add
 135. /api/EMIConfiguration/Get/${configId}
 136. /api/EMIConfiguration/GetAll?BankInfoName=${searchParam}&PageNumber=${page}&PageSize=${size}
 137. /api/EMIConfiguration/Update
 138. /api/Email/GetEmailInfoManualRefundDetails?ServiceId=${refundDetails?.serviceid}&BookingOrRequestID=${refundDetails?.requestcode}
 139. /api/Email/GetEmailInfoPaymentReceiveDetails?requestId=${id}
 140. /api/Email/SendEmail
 141. /api/EmailTemplate/Add
 142. /api/EmailTemplate/Delete
 143. /api/EmailTemplate/Get/${emailId}
 144. /api/EmailTemplate/GetAll?Subject=${searchParam}&PageNumber=${page}&PageSize=${size}
 145. /api/EmailTemplate/Update
 146. /api/FlightInformations/Add
 147. /api/FlightInformations/Delete
 148. /api/FlightInformations/Get/${flightInformationId}
 149. /api/FlightInformations/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}
 150. /api/FlightInformations/Update
 151. /api/Flights/Add
 152. /api/Flights/Delete
 153. /api/Flights/Get/${flightId}
 154. /api/Flights/GetAll?PageNumber=${page}&PageSize=${size}&SearchText=${searchParam}
 155. /api/Flights/Update
 156. /api/GatewayChannel/Get/${channelId}
 157. /api/GatewayChannel/Get/${gatewayChannelId}
 158. /api/GatewayChannel/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 159. /api/GatewayChannel/Update
 160. /api/GeneralConfiguration/AddUpdate
 161. /api/GeneralConfiguration/GetCurrentGeneralConfiguration
 162. /api/GeneralConfiguration/GetOtpLimitsConfigById?id=${otpId}
 163. /api/GeneralConfiguration/GetOtpLimitsConfiguration?PageNumber=${1}&PageSize=${10000}
 164. /api/GeneralConfiguration/GetRedisKeyList
 165. /api/GeneralConfiguration/RemoveRedisKey
 166. /api/GeneralConfiguration/UpdateOtpLimitsConfig
 167. /api/HeroBanner/Add
 168. /api/HeroBanner/Delete
 169. /api/HeroBanner/Get/${heroBannerId}
 170. /api/HeroBanner/GetAll
 171. /api/HeroBanner/Update
 172. /api/HeroBanner/UpdateHeroBannerStatus/${heroBannerId}
 173. /api/HolidayPackage/Add
 174. /api/HolidayPackage/Delete
 175. /api/HolidayPackage/Get/${holidayPackageId}
 176. /api/HolidayPackage/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 177. /api/HolidayPackage/Update
 178. /api/HotDeal/Add
 179. /api/HotDeal/Delete
 180. /api/HotDeal/Get/${hotDealsId}
 181. /api/HotDeal/GetAll
 182. /api/HotDeal/Reorder
 183. /api/HotDeal/Update
 184. /api/ManualRefund/DropdownForPaymentDateSelection
 185. /api/ManualRefund/DropdownForRefundDateSelection
 186. /api/ManualRefund/GetAllToBeRefund?PageNumber=${page}&PageSize=${size}&${searchQueryFilter}
 187. /api/ManualRefund/GetBookingInfoForRefund?ServiceId=${serviceId}&BookingOrRequestID=${bookingId}
 188. /api/ManualRefund/GetDropdownForService
 189. /api/ManualRefund/GetManualRefundDetails?PageNumber=${page}&PageSize=${size}&${searchQueryFilter}
 190. /api/ManualRefund/ManualRefundAdd
 191. /api/MonthlyPrices/Add
 192. /api/MonthlyPrices/Delete
 193. /api/MonthlyPrices/Get/${priceId}
 194. /api/MonthlyPrices/GetAll?PageNumber=${page}&PageSize=${size}
 195. /api/MonthlyPrices/Update
 196. /api/NotificationSetup/Add
 197. /api/NotificationSetup/GetAll
 198. /api/Organization/Add
 199. /api/Organization/Delete
 200. /api/Organization/DropdownForOrganizations
 201. /api/Organization/Get/${organizationIdForUpdate?.id}
 202. /api/Organization/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}
 203. /api/Organization/Update
 204. /api/PaymentMethod/Add
 205. /api/PaymentMethod/Delete
 206. /api/PaymentMethod/DropdownForPaymentMethods
 207. /api/PaymentMethod/Get/${paymentMethodId}
 208. /api/PaymentMethod/GetAll
 209. /api/PaymentMethod/Reorder
 210. /api/PaymentMethod/Update
 211. /api/PaymentMethodBankInformation/Delete
 212. /api/PaymentMethodCardInformation/Delete
 213. /api/PaymentMethodCardInformation/updateIsDefaultProperty?id=${paymentMethodCardInfoId}
 214. /api/PaymentReceive/DropdownForPaymentDateSelection
 215. /api/PaymentReceive/GetBookingInfo?${query}
 216. /api/PaymentReceive/GetDropdownForPaymentStatus
 217. /api/PaymentReceive/GetDropdownForService
 218. /api/PaymentReceive/GetPaymentDetails?PageNumber=${page}&PageSize=${size}&${queryFilters}
 219. /api/PaymentReceive/GetPaymentSummaryReport?PageNumber=${page}&PageSize=${size}&${queryFilters}
 220. /api/PaymentReceive/PaymentReceiveAdd
 221. /api/PointOfContact/Add
 222. /api/PointOfContact/Delete
 223. /api/PointOfContact/Get/${pointId}
 224. /api/PointOfContact/GetAll?PartnerName=${searchParam}${categoryId ? 
 225. /api/PointOfContact/Update
 226. /api/PowerBI/GetEmbedInfo
 227. /api/PromotionalBanner/AddUpdate
 228. /api/PromotionalBanner/GetCurrentItem
 229. /api/PromotionalPushNotification/Add
 230. /api/PromotionalPushNotification/Delete
 231. /api/PromotionalPushNotification/Get/${notificationId}
 232. /api/PromotionalPushNotification/GetAll
 233. /api/PromotionalPushNotification/Update
 234. /api/PushNotification/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}
 235. /api/PushNotification/GetAllByUser
 236. /api/PushNotification/MarkAsRead/${id}
 237. /api/PushNotificationPermission/GetUserwisePushNotificationPermission?PushNotificationTypeId=${pushNotificationTypeId}&RoleId=${roleId}
 238. /api/PushNotificationPermission/SaveUserwisePushNotificationPermission
 239. /api/RealTimeFares/Add
 240. /api/RealTimeFares/Delete
 241. /api/RealTimeFares/Get/${realTimeFareSetupId}
 242. /api/RealTimeFares/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}
 243. /api/RealTimeFares/Update
 244. /api/Report/GetB2CUserListReportNExport
 245. /api/Report/GetPaymentReceiveDetailsReportNExport
 246. /api/Report/GetPaymentSummaryReportNExport
 247. /api/Report/GetPaymentToBeRefundReportNExport
 248. /api/SMSTemplate/Add
 249. /api/SMSTemplate/Delete
 250. /api/SMSTemplate/Get/${smsId}
 251. /api/SMSTemplate/GetAll?Message=${searchParam}&PageNumber=${page}&PageSize=${size}
 252. /api/SMSTemplate/Update
 253. /api/Slugs/Add
 254. /api/Slugs/Delete
 255. /api/Slugs/Get/${slugSetupId}
 256. /api/Slugs/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}
 257. /api/Slugs/GetDropdownForSlugs
 258. /api/Slugs/Update
 259. /api/SpecialOffer/Add
 260. /api/SpecialOffer/Delete
 261. /api/SpecialOffer/Get/${specialOffersId}
 262. /api/SpecialOffer/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 263. /api/SpecialOffer/Update
 264. /api/SupplierType/Add
 265. /api/SupplierType/Delete
 266. /api/SupplierType/DropdownForSupplierTypes
 267. /api/SupplierType/Get/${supplierTypeId}
 268. /api/SupplierType/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}
 269. /api/SupplierType/Update
 270. /api/Weathers/Add
 271. /api/Weathers/Delete
 272. /api/Weathers/Get/${weatherSetupId}
 273. /api/Weathers/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}
 274. /api/Weathers/Update
 275. /api/log?${searchQuery}

==========================================================================================
7. OTHER / SMALLER BASE URLS
==========================================================================================

7a. FLIGHT ADMIN BASE URL  ->  http://192.168.169.98:30008  [DEAD CODE - see note]
    Axios instance: flightAPI (src/flight/helpers/flightAPI.js)
    IMPORTANT: flightQueryClient (src/flight/helpers/flightQueryClient.js) is never
    imported anywhere in the app, and the components below that call these endpoints
    (TripDetailsInputs.jsx, getDropdownData.js) are never imported by anything reachable
    from App.jsx's routes either. The flight/ directory's SHARED UI components (PageTitle,
    Toaster, CustomLoading, TableComponents) ARE still reused by other live modules -
    only flight's own pages/business-logic/endpoints are dead. Confirms this matches
    what you flagged: 'flight (these will be deprecated)'.
    Endpoints found (unreachable in the current build):
     1. api/Supplier/DropdownForSuppliers      (flight/components/Common/TripDetailsInputs.jsx)
     2. api/CommonDropdown/DropdownForAirlines
     3. api/CommonDropdown/DropdownForTripTypes    (also duplicated in flight/helpers/getDropdownData.js)
     4. api/CommonDropdown/DropdownForCabinClasses
     5. api/CommonDropdown/DropdownForAirports     (also duplicated in flight/helpers/getDropdownData.js)
     6. api/CommonDropdown/DropdownForCities
     7. api/CommonDropdown/DropdownForCountries

7b. ADMIN PANEL / INDIGO BASE URL  ->  http://18.138.20.165:6208  (hardcoded fallback,
    not in src/constants/ServerEndpoints.js - separate one-off constant)
    Axios instance: indigoAPI (src/adminPanel/helpers/IndigoApi.js)
    Env override: VITE_PROD_INDIGO_BASE_URL
    (No literal endpoint call sites found via indigoAPI in this pass - file defines the
    instance but a targeted follow-up grep for `indigoAPI.` call sites is recommended
    if backend needs 100% certainty here.)

7c. LOG SERVER BASE URL  ->  (empty by default; VITE_LOG_SERVER_BASE_URL)
    Axios instance: logServerAPI (src/adminPanel/helpers/logServerAPI.js)
    (No literal endpoint call sites found via logServerAPI in this pass.)

7d. AI ACCOUNTING BASE URL  ->  http://10.70.62.2:8000
    Not an axios instance - plain fetch() call.
     1. ai/accounting   (common/pages/Home/HomePage.jsx, dashboard AI summary card)

7e. SOCKET ACCOUNTING BASE URL  ->  http://10.70.57.91:4001  (same physical backend as
    Accounting - SignalR/WebSocket, not REST)
     1. hubs/import   (accounting/hooks/useSocket.js - SignalR hub connection)
     2. hubs/import?access_token=${accessToken}  (accounting/hooks/useSocket_plainWS.js -
        plain WebSocket variant of the same hub, 2 separate implementations of the same
        connection, see section 8)
==========================================================================================
8. CROSS-CUTTING DUPLICATES / INCONSISTENCIES  (the main thing you asked for)
==========================================================================================

8.1 SAME QUERY-PARAM NAME, DIFFERENT CASING (3 call sites, same endpoint)
------------------------------------------------------------------------------------------
  api/Menu/GetUserWiseMenu
    - ?subModuleId=...   security/pages/Menu/MenuActionModal.jsx:84
    - ?submoduleId=...   security/pages/RoleWiseMenu/RoleWiseMenuTable.jsx:25
    - ?SubmoduleId=...   context/MenuProvider.jsx:133
  ASP.NET model binding is normally case-insensitive on query keys, so this likely
  works today by accident - but it's worth getting backend/frontend to agree on ONE
  casing convention, since a future stricter binder change would silently break 2 of 3.

  api/B2CUser/GetB2CUserInformationById
    - ?UserId=...   (one adminPanel call site)
    - ?userId=...   (another adminPanel call site)
  Same class of issue as above, smaller blast radius.

8.2 SAME ENDPOINT HARDCODED IN MULTIPLE PLACES INSTEAD OF REUSING ONE CONSTANT
------------------------------------------------------------------------------------------
  api/Login/UserLogout  (AUTH base URL, via encryptedSecurityAPI) - called independently from FOUR files:
    - accounting/InactivityWrapper.jsx           (auto-logout on idle timeout)
    - common/components/NavigationPanels/ProfileMenu.jsx  (manual logout button)
    - common/pages/Auth/ChangePassword-adjacent flows (security/pages/UserProfile/ChangePassword.jsx)
    - security/pages/UserProfile/TwoFactorAuthentication.jsx
  Same literal string and same encryptedSecurityAPI.post call shape in all 4 - a shared
  `logout()` helper would remove 3 of the 4 duplications. Functionally harmless today.

  api/User/DropdownForUsers  (inside the Accounting module itself)
    - accounting/api/endpoints.js's own GetDropdownForUsers key exists...
    - ...but accounting/components/reports/TransactionFilter/TransactionReportFilter.jsx
      hardcodes the literal string again instead of importing API.GetDropdownForUsers.

  api/Role/DropdownForRoles  (inside Accounting)
    - No key for this exists in accounting/api/endpoints.js at all, yet it's called from
      TWO accounting pages (VoucherTypeWiseGLMapping.jsx, UserBranchRoleMap.jsx) as a raw
      literal. Should probably be promoted to a real key in endpoints.js.

  api/CommonDropdown/GetDropdownForDataSources  - has a real key (API.DATA_SOURCES_DD) but
    DatabaseAuditLogSearch.jsx hardcodes the literal instead of using it.

  api/DataUpload/*  (4 endpoints) - DataUpload.jsx and DataUpload_Socket.jsx are two
    near-parallel implementations of the same upload flow (socket vs polling variant,
    presumably deliberate) and duplicate all 4 of their own endpoint literals rather than
    sharing a constants file. Not in accounting/api/endpoints.js at all.

  api/CommonDropdown/DropdownForTripTypes and api/CommonDropdown/DropdownForAirports
    (dead Flight module) - flight/helpers/getDropdownData.js and
    flight/components/Common/TripDetailsInputs.jsx both independently fetch the same two
    endpoints. Moot since the whole module is unreachable, but flagged for completeness.

8.3 SAME ENDPOINT PATH, DIFFERENT BACKENDS (worth confirming with backend team)
------------------------------------------------------------------------------------------
  api/User/DropdownForUsers
    - ACCOUNTING base URL (http://10.70.57.91:4001)
    - REQUISITION base URL (http://10.70.57.91:4003)
    These are DIFFERENT physical servers today. If they're meant to return the same
    user list, confirm the two backends are actually kept in sync; if they're meant to
    be independent user sets, no action needed - just flagging the identical naming.

  api/CurrencyInformation/GetDropdownForCurrency
    - ACCOUNTING base URL (4001)  vs  REQUISITION base URL (4003) - same as above.

  api/FinancialYear/DropdownForFinancialYears  and  api/Supplier/GetDropdownForSupplier
    - ACCOUNTING base URL (4001)  vs  ASSET MANAGEMENT base URL (4001)
    These two currently point at the SAME physical backend (see PROD_ASSET_MGMT_BASE_URL
    in prodVariables.js), and assetManagement/api/endPoint.js even comments
    'Shared master data (same backend as accounting)' - this one is confirmed
    intentional, not a bug, listed for completeness only.

8.4 SAME LOGICAL CONCEPT, DIFFERENT RESOURCE NAME ACROSS MODULES (not true duplicates,
    but similar enough to cause confusion - verify each is intentionally separate)
------------------------------------------------------------------------------------------
  'DropdownForSuppliers'-shaped endpoints exist as THREE different paths:
    - api/Supplier/GetDropdownForSupplier        (Accounting + Asset Mgmt, shared backend)
    - api/CommonSupplier/DropdownForSuppliers    (Admin Panel)
    - api/Supplier/DropdownForSuppliers           (dead Flight module)

  'DropdownForRoles'-shaped endpoints exist as TWO different paths on TWO different backends:
    - api/Role/DropdownForRoles          (Security/Auth backend, 4002 - called from
      security/pages/Role/Roles.jsx AND, confirmed via explicit authAxiosInstance /
      encryptedSecurityAPI calls, from two Accounting-module pages too - see 8.2)
    - api/CommonDropdown/DropdownForRoles (Admin Panel backend, 30001 - unrelated endpoint,
      same naming pattern only)

8.5 SAME KEY-LESS ENDPOINT DEFINED TWICE UNDER DIFFERENT CONSTANT NAMES (Accounting)
------------------------------------------------------------------------------------------
  api/ProfitCenter/GetDropdownForProfitCenters   <-  both GET_PROFIT_CENTERS and
                                                      GetDropdownForProfitCenters
  api/DepartmentSetup/GetDropdownForDepartmentSetup  <-  both GET_DEPARTMENTS and
                                                      GetDropdownForDepartmentSetup
  api/FinancialCenter/GetDropdownForFinancialSetups  <-  both GET_FINANCIAL_CENTERS and
                                                      GetDropdownForFinancialSetups
  api/BudgetHead/DropdownForBudgetHead   <-  both BUDGET_HEAD_DROPDOWN and
                                              DROPDOWN_FOR_BUDGET_HEAD
  Harmless (both keys resolve to the same URL), but easy cleanup - drop one alias each.

8.6 PLACEHOLDER / INCOMPLETE ENDPOINT STUBS (Accounting) - not duplicates, flagging separately
------------------------------------------------------------------------------------------
  COMMON_COA_MAP_EXPORT_API, SUPPLIER_COA_MAP_EXPORT_API,
  VOUCHER_WISE_PARTICULAR_MAP_EXPORT_API, CHART_OF_PARENT_ACCOUNT_MAP_EXPORT_API
  are all literally just `api/` in source (endpoints.js lines 262-269, each commented
  '// get') - these 4 export endpoints were never actually implemented/wired up. If any
  of these features are live, backend should confirm what the real path should be.

8.7 TWO IMPLEMENTATIONS OF THE SAME SOCKET CONNECTION (Accounting)
------------------------------------------------------------------------------------------
  hubs/import  (SignalR, accounting/hooks/useSocket.js)  vs
  hubs/import?access_token=...  (plain WebSocket, accounting/hooks/useSocket_plainWS.js)
  Same hub path, two different client implementations - confirm only one is actually
  wired into a live component before assuming both are needed server-side.

8.8 SAME URL UNDER TWO CONSTANT NAMES *ON PURPOSE* - do NOT apply 8.5's advice here
------------------------------------------------------------------------------------------
  SettingConfiguration is REST-shaped: the backend dropped the verb segment from these
  routes (2026-09-08 - it was api/SettingConfiguration/Get/GlSetting, now
  api/SettingConfiguration/GlSetting), so a read and its write share ONE url and are
  told apart by the HTTP METHOD. Four pairs now look like 8.5-style duplicate aliases
  in this table but are not - dropping either half breaks that screen:

    api/SettingConfiguration/GlSetting           GET GetGlSetting / PUT   UpdateGlSetting
    api/SettingConfiguration/AmountSeparator     GET GetAmountSeparator / PATCH PatchAmountSeparator
    api/SettingConfiguration/VoucherPostingMode  GET GetVoucherPostingMode / PATCH PatchVoucherPostingMode
    api/SettingConfiguration/VoucherNumberFormat GET GetVoucherNumberFormat / PATCH PatchVoucherNumberFormat

  Verified against the service's own swagger (/swagger/v1/swagger.json): those 4 paths
  expose exactly those method pairs, and the 3 *Dropdown routes are GET only. Note
  GlSetting is PUT, not PATCH, unlike the other three.

  Also confirmed there: VoucherNumberFormatDropdown really does point at
  api/SettingConfiguration/VoucherDateFormatDropdown. The Number-vs-Date mismatch is
  in the CONSTANT NAME only - there is no VoucherNumberFormatDropdown route. Do not
  'correct' the path.

==========================================================================================
9. DEAD / ORPHANED CODE FOUND DURING THIS AUDIT (not 'consumed', excluded from counts above)
==========================================================================================
- src/accounting/utilities/customFetch.js - defines its own token-refresh flow calling
  api/Login/refresh-token (lowercase variant, NOT the same casing as the live
  api/Login/RefreshToken in tokenInterceptorInjection.js) - this whole file is never
  imported anywhere in the codebase. Dead.
- src/requisition/pages/RequisitionReportModal.jsx - a `useQuery` call to
  api/Report/Transaction?TransactionId=...&PostingStatus=... is fully commented out.
  Not live.
- src/shared/contexts/ApiClientContext.jsx / src/shared/api/Mutations.js - import
  tour/visa/hotel axios instances from paths that DO NOT EXIST anywhere in this repo
  (src/tour, src/visa, src/hotel don't exist). Nothing else in the app imports this
  context or its Mutations helper, so it's fully orphaned and would fail to even build
  if anything DID import it. Flagging in case backend was told these modules exist.
- Entire src/flight/ module's own pages/business logic - see section 7a.

==========================================================================================
END OF INVENTORY
```

---

## Keeping this current

Sections 1-4 are generated from these files - do not hand-edit those tables:

| Module | Endpoint-constants file |
|---|---|
| Accounting | `src/accounting/api/endpoints.js` |
| Asset Management | `src/assetManagement/api/endPoint.js` |
| Requisition | `src/requisition/api/endpoints.js` |

**Two traps when checking these by hand:**

1. Paths are built from template literals. Accounting uses `${ApiPrefix}`; Requisition additionally has its own per-area constants (`REQUISITION__BASE_API_URL`, `USER__BASE_API_URL`, `DEPT_BASE_API_URL`, `CURRENCY_INFORMATION__BASE_API_URL`). Reading the raw file gives you the template, not the request path.
2. Commented-out entries look identical to live ones in a grep. They are excluded here.

**Sections 5-9 (Security, Admin Panel, other base URLs, duplicates, dead code) are hand-maintained** - those modules hardcode paths inline, so there is no single file to generate from. Re-audit them by grepping call sites when they change.

When anything changes, update the **Last checked** line at the top so the next reader can tell at a glance whether this still reflects the code.

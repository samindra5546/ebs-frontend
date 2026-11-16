// --- third-party packages ---
import { lazy } from '@loadable/component';

// --- @accounting module ---
import {
  account_category_route__path,
  ACCOUNTING_DASHBOARD_PATH,
  CASH_FLOW_REPORT_PATH,
  CHEQUE_BANK_ACCOUNT,
  CHEQUE_BANK_BRANCH,
  CHEQUE_BANK_LIST,
  CHEQUE_MODIFY_CREATE,
  CHEQUE_MODIFY_UPDATE,
  CHEQUE_PRINTING,
  CHEQUE_QUEUE,
  CUSTOMER_MASTER,
  CUSTOMER_RECON_CONFIG,
  DEPARTMENT_INFO_PATH,
  EMPLOYEE_MASTER,
  EMPLOYEE_RECON_CONFIG,
  FEEDER_MASTER,
  FEEDER_RECON_CONFIG,
  FEEDER_SUMMARY_REPORT,
  FEEDER_WISE_BALANCE,
  general_entry_path,
  general_list_path,
  group_wise_customer_code_range_route__path,
  group_wise_supplier_code_range_route__path,
  INTEGRATED_DATA_LIST,
  NOTIFICATION_GROUP,
  OPERATION,
  periods_route__path,
  posting_key_route__path,
  spgl_route__path,
  SUPPLIER_MASTER,
  SUPPLIER_RECON_CONFIG,
  SYSTEM_HEALTH_PATH,
  voucher_category_route__path,
  VOUCHER_TEMPLATE,
  VOUCHER_TYPE,
  VOUCHER_TYPE_PARTICULAR
} from '@accounting/utilities/pathName';

/**

Always convert imports to lazy imports

**/

//--------------------  DASHBOARD --------------------
//#region
const AccountingDashboard = lazy(
  () => import('./pages/dashboard/AccountingDashboard')
);
//#endregion

//--------------------  AUDIT --------------------
//#region
const AuditStatus = lazy(() => import('./pages/audit/AuditStatus'));
const GenericEntry = lazy(() => import('./pages/audit/GenericEntry'));
const GenericFunction = lazy(() => import('./pages/audit/GenericFunction'));
const AccTransactionLogs = lazy(
  () => import('./pages/audit/AccTransactionLogs')
);
const InboxLog = lazy(() => import('./pages/audit/InboxLog'));
const CacheMaster = lazy(() => import('./pages/audit/CacheMaster'));
//#endregion

//--------------------  central configuration --------------------

//#region
const CompanySetup = lazy(
  () => import('./pages/centralconfiguration/CompanySetup')
);
const SystemHealth = lazy(
  () => import('./pages/centralconfiguration/SystemHealth')
);
const GLSettings = lazy(
  () => import('./pages/centralconfiguration/GLSettings')
);
const AmountSeparator = lazy(
  () => import('./pages/centralconfiguration/AmountSeparator')
);
const ReleasedVersions = lazy(() => import('./pages/ReleasedVersions'));
const ReleaseDetails = lazy(
  () => import('./pages/ReleasedVersions/ReleaseDetails')
);
const DeploymentStatus = lazy(
  () => import('./pages/ReleasedVersions/DeploymentStatus')
);
const OtherConfig = lazy(
  () => import('./pages/centralconfiguration/OtherConfig')
);
const DimensionSetup = lazy(
  () => import('./pages/centralconfiguration/DimensionSetup')
);
const DimensionItemSetup = lazy(
  () => import('./pages/DimensionItems/DimensionItemSetup')
);
const DimensionItemMapping = lazy(
  () => import('./pages/DimensionItemsMapping/DimensionItemMapping')
);
const DimensionItemMappingModify = lazy(
  () => import('./pages/DimensionItemsMapping/DimensionItemMappingModify')
);
const PartyTypeSetup = lazy(
  () => import('./pages/centralconfiguration/PartyTypeSetup')
);
const PartnerGroup = lazy(
  () => import('./pages/centralconfiguration/PartnerGroup/PartnerGroup')
);
const FiscalYearSetup = lazy(
  () => import('./pages/centralconfiguration/FiscalYearSetup')
);
const Weekend = lazy(() => import('./pages/centralconfiguration/Weekend'));
const HolidaySetup = lazy(
  () => import('./pages/centralconfiguration/HolidaySetup')
);
const BranchSetup = lazy(
  () => import('./pages/centralconfiguration/BranchSetup')
);
const CurrencySetup = lazy(
  () => import('./pages/centralconfiguration/CurrencySetup')
);
const CreateOrUpdateCurrencyRate = lazy(
  () =>
    import('./components/centralconfiguration/currencyrate/create-or-update-currencyrate.component')
);

const ProfitCenter = lazy(
  () => import('./pages/centralconfiguration/centerSetup/profitCenter')
);
const FinancialCenter = lazy(
  () => import('./pages/centralconfiguration/centerSetup/financialCenter')
);
const BusinessCenter = lazy(
  () => import('./pages/centralconfiguration/centerSetup/businessCenter')
);
const AirportSetup = lazy(
  () => import('./pages/centralconfiguration/centerSetup/AirportSetup')
);
const POSsetup = lazy(
  () => import('./pages/centralconfiguration/centerSetup/POSsetup')
);
const Department = lazy(
  () => import('./pages/centralconfiguration/centerSetup/department')
);
const DepartmentInfo = lazy(
  () => import('./pages/centralconfiguration/DepartmentInfo')
);
const CurrencyRate = lazy(
  () => import('./pages/centralconfiguration/CurrencyRate')
);
const PolicySetup = lazy(
  () => import('./pages/centralconfiguration/PolicySetup')
);
const GlCodeMapping = lazy(
  () => import('./pages/centralconfiguration/GlCodeMapping')
);

const CashFlowStatement = lazy(
  () => import('./pages/centralconfiguration/CashFlowStatement')
);
// 2026-10-13: user-branch moved to the Admin module's route list
// (src/security/AdminRoutes.jsx), still under AccountingAdminOutlet.
// const UserBranch = lazy(
//   () => import('./pages/centralconfiguration/userBranchRoleMap/UserBranch')
// );
// const UserBranchMap = lazy(
//   () => import('./pages/centralconfiguration/userBranchRoleMap/UserBranchMap')
// );
const ConsumerUserMap = lazy(
  () => import('./pages/centralconfiguration/ConsumerUserMap')
);
const DataUpload = lazy(
  () => import('./pages/centralconfiguration/DataUpload_Socket')
);

const CFScoaMap = lazy(() => import('./pages/centralconfiguration/CFScoaMap'));
const PostingKey = lazy(
  () => import('./pages/centralconfiguration/PostingKey')
);
const GLindicator = lazy(
  () => import('./pages/centralconfiguration/GLindicator')
);
const AccountCategory = lazy(
  () => import('./pages/centralconfiguration/AccountCategory')
);
const VoucherCategory = lazy(
  () => import('./pages/centralconfiguration/VoucherCategory')
);
const GroupWiseCustomerCodeRange = lazy(
  () => import('./pages/centralconfiguration/GroupWiseCustomerCodeRange')
);
const GroupWiseSupplierCodeRange = lazy(
  () => import('./pages/centralconfiguration/GroupWiseSupplierCodeRange')
);
const CreateOrUpdatePeriod = lazy(
  () => import('./components/centralconfiguration/periods/createOrUpdatePeriod')
);

//#endregion

//--------------------  ota integration --------------------

//#region
const Operation = lazy(() => import('./pages/ota-integration/Operation'));
const VoucherType = lazy(() => import('./pages/ota-integration/VoucherType'));
const VoucherOperationMap = lazy(
  () => import('./pages/ota-integration/VoucherOperationMap')
);
const VoucherWiseGLmap = lazy(
  () => import('./pages/ota-integration/VoucherWiseGLmap')
);
const VoucherOperationMapCreate = lazy(
  () => import('./pages/ota-integration/VoucherOperationMapCreate')
);
const VoucherTypeParticularMapCreate = lazy(
  () => import('./pages/ota-integration/VoucherTypeParticularMapCreate')
);
const IntegratedDataList = lazy(
  () => import('./pages/ota-integration/IntegratedDataList')
);
const AccountCodeSetup = lazy(
  () => import('./pages/ota-integration/AccountCodeSetup')
);
//#endregion

//--------------------  periodical process --------------------

//#region
const DayOpenClose = lazy(
  () => import('./pages/periodicalprocess/DayOpenClose')
);
const FiscalYearClosing = lazy(
  () => import('./pages/periodicalprocess/FiscalYearClosing')
);
const FiscalYearReopen = lazy(
  () => import('./pages/periodicalprocess/FiscalYearReopen')
);
//#endregion

// -- report configuration -- //
const FinancialReportCaption = lazy(
  () => import('./pages/report-configurations/FinancialReportCaption')
);
// -- end report configuration -- //

//--------------------  reports --------------------

//#region

const LedgerReportGeneral = lazy(
  () => import('./pages/reports/LedgerReportGeneral/LedgerReportGeneral')
);
const FinancialReport = lazy(
  () => import('./pages/reports/FinancialReport/FinancialReport')
);
const CashFlowReport = lazy(() => import('./pages/reports/CashFlowReport'));
const TransactionReport = lazy(
  () => import('./pages/reports/TransactionReport/TransactionReport')
);
const IncomeStatement = lazy(() => import('./pages/reports/IncomeStatement'));
const BalanceSheet = lazy(() => import('./pages/reports/BalanceSheet'));
const LedgerReport = lazy(() => import('./pages/reports/LedgerReport'));
const LedgerReportSummary = lazy(
  () => import('./pages/reports/LedgerSummaryReport/LedgerReportSummary')
);
const TrialBalanceReport = lazy(
  () => import('./pages/reports/TrialBalanceReport/TrialBalanceReport')
);

// const TrialBalanceReportPreview = lazy(
//   () => import('./pages/reports/TrialBalanceReportPreview')
// );
// const FinancialReportPreview = lazy(
//   () => import('./pages/reports/FinancialReportPreview')
// );
// const LedgerReportPreview = lazy(
//   () => import('./pages/reports/LedgerReportPreview')
// );

const ReportBuilder = lazy(() => import('./components/reports/ReportBuilder'));
const CustomerWiseBalance = lazy(
  () => import('./pages/reports/CustomerWiseBalance')
);
const CustomerWiseSummaryReport = lazy(
  () => import('./pages/reports/SummaryReport/CustomerWiseSummaryReport')
);
const SupplierWiseBalance = lazy(
  () => import('./pages/reports/SupplierWiseBalance')
);
const SupplierWiseSummaryReport = lazy(
  () => import('./pages/reports/SummaryReport/SupplierWiseSummaryReport')
);
const EmployeeWiseBalance = lazy(
  () => import('./pages/reports/EmployeeWiseBalance/EmployeeWiseBalance')
);
const EmployeeWiseSummaryReport = lazy(
  () => import('./pages/reports/SummaryReport/EmployeeWiseSummaryReport')
);
const PaymentReceiptReport = lazy(
  () => import('./pages/reports/PaymentReceiptReport/PaymentReceiptReport')
);

//#endregion

//--------------------  GL Module --------------------

//#region
const ParentGL = lazy(() => import('./pages/centralconfiguration/ParentGL'));
const SubsidiaryGL = lazy(
  () => import('./pages/centralconfiguration/SubsidiaryGL')
);
const VoucherTemplateList = lazy(
  () => import('./pages/voucherTemplate/VoucherTemplateList')
);
const NotificationGroupList = lazy(
  () => import('./pages/notificationGroup/NotificationGroupList')
);
const NotificationGroupCreateOrUpdate = lazy(
  () => import('./pages/notificationGroup/NotificationGroupCreateOrUpdate')
);
const ContraGLMapping = lazy(
  () => import('./pages/centralconfiguration/ContraGLMapping')
);
const ContraGLMappingCreate = lazy(
  () => import('./pages/centralconfiguration/ContraGLMappingCreate')
);
const ChartOfAccounting = lazy(
  () => import('./pages/centralconfiguration/ChartOfAccounting')
);
const JVentry = lazy(() => import('./pages/GLmodule/JVentry'));
const BranchGLCodeMap = lazy(() => import('./pages/GLmodule/BranchGLCodeMap'));
const InvoiceList = lazy(() => import('./pages/shared/InvoiceList'));
const MultiVoucher365 = lazy(
  () => import('./components/GLmodule/MultiVoucher365')
);
const Voucher365List = lazy(() => import('./pages/GLmodule/Voucher365List'));
const BatchWiseTransactionDetails = lazy(
  () => import('./pages/GLmodule/BatchWiseTransactionDetails')
);
const VoucherTypeWiseGLMapping = lazy(
  () => import('./pages/GLmodule/VoucherTypeWiseGLMapping')
);
const VoucherAccessControl = lazy(
  () => import('./pages/GLmodule/VoucherAccessControl')
);
const LockDate = lazy(() => import('./pages/GLmodule/LockDate'));
//#endregion

//--------------------  account payable --------------------

//#region
const Supplier = lazy(() => import('./pages/accountPayable/Supplier'));
const SupplierReconGLconfig = lazy(
  () => import('./pages/accountPayable/SupplierReconGLconfig')
);
const SupplierLedgerReport = lazy(
  () => import('./pages/reports/SupplierLedgerReport/SupplierLedgerReport')
);

//#endregion

//--------------------  account receivable --------------------

//#region
const Customer = lazy(() => import('./pages/accountReceivable/Customer'));
const CustomerReconGLconfig = lazy(
  () => import('./pages/accountReceivable/CustomerReconGLconfig')
);
const CustomerLedgerReport = lazy(
  () => import('./pages/reports/CustomerLedgerReport/CustomerLedgerReport')
);
//#endregion

//--------------------  employee --------------------

//#region
const Employee = lazy(() => import('./pages/Employee/Employee'));
const EmployeeReconGLconfig = lazy(
  () => import('./pages/Employee/EmployeeReconGLconfig')
);
//#endregion

//--------------------  feeder ledger --------------------

//#region
const Feeder = lazy(() => import('./pages/FeederLedger/Feeder'));
const FeederReconGLconfig = lazy(
  () => import('./pages/FeederLedger/FeederReconGLconfig')
);
const FeederWiseBalance = lazy(
  () => import('./pages/reports/FeederWiseBalance/FeederWiseBalance')
);
const FeederWiseSummaryReport = lazy(
  () => import('./pages/reports/SummaryReport/FeederWiseSummaryReport')
);
//#endregion

//--------------------  cheque management --------------------

//#region
const BankList = lazy(() => import('./pages/chequeManagement/BankList'));
const BankBranchList = lazy(
  () => import('./pages/chequeManagement/BankBranchList')
);
const BankBranchModify = lazy(
  () => import('./pages/chequeManagement/BankBranchModify')
);
const GatewayBankAccountMap = lazy(
  () => import('./pages/chequeManagement/GatewayBankAccountMap')
);
const PaymentGateway = lazy(
  () => import('./pages/chequeManagement/PaymentGateway')
);
const BankAccountList = lazy(
  () => import('./pages/chequeManagement/BankAccountList')
);
const BankAccountModify = lazy(
  () => import('./pages/chequeManagement/BankAccountModify')
);
const ChequeQueue = lazy(() => import('./pages/chequeManagement/ChequeQueue'));
const ChequePrinting = lazy(
  () => import('./pages/chequeManagement/ChequePrinting')
);
const BankLedgerReport = lazy(
  () => import('./pages/reports/BankLedgerReport/BankLedgerReport')
);
const AccountWiseSummaryReport = lazy(
  () => import('./pages/reports/SummaryReport/AccountWiseSummaryReport')
);

const CenterConfigurationSetup = lazy(
  () =>
    import('./pages/centralconfiguration/centerSetup/centerConfigurationSetup')
);

const BudgetHeadGlMappings = lazy(
  () => import('./components/budgetManagement/BudgetHeadGlMappings')
);

const BudgetHeadGLMappingCreate = lazy(
  () => import('./components/budgetManagement/BudgetHeadGLMappingCreate')
);

const BudgetHeadList = lazy(
  () => import('./components/budgetManagement/BudgetHeadList')
);

const BudgetHeadWiseAmount = lazy(
  () => import('./components/budgetManagement/BudgetHeadWiseAmount')
);
const BudgetHeadWiseAmountCreate = lazy(
  () =>
    import('./components/budgetManagement/budget-head-wise-amount-create.component')
);
const BudgetReport = lazy(() => import('./components/reports/BudgetReport'));
//#endregion

const AccountingRoutes = [
  /**
   * -------------------- dashboard --------------------
   * **/
  //#region
  {
    // Gated by its own backend menu entry (frontendRoute 'accounting-dashboard').
    // `/` is the landing page now - see src/common/pages/Home/HomePage.jsx.
    path: ACCOUNTING_DASHBOARD_PATH,
    element: <AccountingDashboard />
  },
  //#endregion

  /**
   * -------------------- audit --------------------
   * **/
  //#region
  {
    path: 'audit-status',
    element: <AuditStatus />
  },
  {
    path: 'generic-entry',
    element: <GenericEntry />
  },
  {
    path: 'generic-function',
    element: <GenericFunction />
  },
  {
    path: 'acc-transaction-logs',
    element: <AccTransactionLogs />
  },
  {
    path: 'inbox-log',
    element: <InboxLog />
  },
  {
    // Gated by its backend menu entry (frontendRoute 'cache-master').
    path: 'cache-master',
    element: <CacheMaster />
  },
  //#endregion

  /**
   * -------------------- central configurations --------------------
   * **/

  //#region
  {
    // Open to every signed-in user - see statusPage in systemSetupConfig.js.
    path: SYSTEM_HEALTH_PATH,
    element: <SystemHealth />
  },
  {
    path: 'company-setup',
    element: <CompanySetup />
  },
  {
    path: 'general-ledger-settings',
    element: <GLSettings />
  },
  {
    path: 'amount-separator',
    element: <AmountSeparator />
  },
  {
    path: 'released-versions',
    element: <ReleasedVersions />
  },
  {
    // Same first path segment as the dashboard, so both sub-pages inherit its
    // menu permission.
    path: 'released-versions/details',
    element: <ReleaseDetails />
  },
  {
    path: 'released-versions/status',
    element: <DeploymentStatus />
  },
  {
    path: 'center-setup',
    element: <OtherConfig />
  },
  {
    path: 'dimension-setup',
    element: <DimensionSetup />
  },
  {
    path: 'dimension-item-setup',
    element: <DimensionItemSetup />
  },
  {
    path: 'dimension-item-mapping',
    element: <DimensionItemMapping />
  },
  {
    path: 'dimension-item-mapping/modify',
    element: <DimensionItemMappingModify />
  },
  {
    path: 'party-type-setup',
    element: <PartyTypeSetup />
  },
  {
    path: 'partner-group',
    element: <PartnerGroup />
  },
  {
    path: 'private-general-ledger',
    element: <SubsidiaryGL isPrivate={true} />
  },
  {
    path: 'budget-report',
    element: <BudgetReport />
  },
  {
    path: 'budget-head-wise-amount/create',
    element: <BudgetHeadWiseAmountCreate />
  },
  {
    path: 'budget-head-wise-amount',
    element: <BudgetHeadWiseAmount />
  },
  {
    path: 'budget-head-gl-mappings',
    element: <BudgetHeadGlMappings />
  },
  {
    path: 'budget-head-gl-mappings/create',
    element: <BudgetHeadGLMappingCreate />
  },
  {
    path: 'budget-head-gl-mappings/create/:budgetHeadId',
    element: <BudgetHeadGLMappingCreate />
  },
  {
    path: 'budget-head-list',
    element: <BudgetHeadList />
  },
  {
    path: 'fiscal-year',
    element: <FiscalYearSetup />
  },
  {
    path: 'weekend',
    element: <Weekend />
  },
  {
    path: 'holiday',
    element: <HolidaySetup />
  },
  {
    path: 'branch-setup',
    element: <BranchSetup />
  },
  {
    path: 'currency-setup',
    element: <CurrencySetup />
  },
  {
    path: 'currency-rate',
    element: <CurrencyRate />
  },
  {
    path: 'currency-rate/set-up',
    element: <CreateOrUpdateCurrencyRate />
  },
  {
    path: 'sbu',
    element: <BusinessCenter />
  },
  {
    path: 'airport-setup',
    element: <AirportSetup />
  },
  {
    path: 'pos-setup',
    element: <POSsetup />
  },
  {
    path: 'financial-center',
    element: <FinancialCenter />
  },
  {
    path: 'service-line',
    element: <ProfitCenter />
  },
  {
    path: 'department',
    element: <Department />
  },
  {
    // api/Department, moved from RequisitionRoutes 2026-11-16.
    path: DEPARTMENT_INFO_PATH,
    element: <DepartmentInfo />
  },
  {
    path: 'policy',
    element: <PolicySetup />
  },
  {
    path: 'branch-wise-gl-code-mapping',
    element: <BranchGLCodeMap />
    // element: <GlCodeMapping />
  },
  {
    path: 'cash-flow-caption',
    element: <CashFlowStatement />
  },
  // 2026-10-13: moved to src/security/AdminRoutes.jsx (see note above).
  // {
  //   path: 'user-branch',
  //   element: <UserBranch />
  // },
  // {
  //   path: 'user-branch/mapping',
  //   element: <UserBranchMap />
  // },
  // {
  //   path: 'user-branch/:id',
  //   element: <UserBranchMap />
  // },
  {
    path: 'data-upload',
    element: <DataUpload />
  },
  {
    path: 'cfs-coa-map',
    element: <CFScoaMap />
  },
  {
    path: posting_key_route__path,
    element: <PostingKey />
  },
  {
    path: spgl_route__path,
    element: <GLindicator />
  },
  {
    path: account_category_route__path,
    element: <AccountCategory />
  },
  {
    path: voucher_category_route__path,
    element: <VoucherCategory />
  },
  {
    path: group_wise_customer_code_range_route__path,
    element: <GroupWiseCustomerCodeRange />
  },
  {
    path: group_wise_supplier_code_range_route__path,
    element: <GroupWiseSupplierCodeRange />
  },
  {
    path: periods_route__path,
    element: <CreateOrUpdatePeriod />
  },
  {
    path: 'consumer-user-map',
    element: <ConsumerUserMap />
  },

  //#endregion

  /**
   * -------------------- ota integration --------------------
   * **/

  //#region
  {
    path: OPERATION,
    element: <Operation />
  },
  {
    path: VOUCHER_TYPE,
    element: <VoucherType />
  },
  {
    path: 'voucher-wise-gl-map',
    element: <VoucherWiseGLmap />
  },
  {
    // path: `${VOUCHER_TYPE_PARTICULAR}/${CHEQUE_MODIFY_CREATE}`,
    path: `${VOUCHER_TYPE_PARTICULAR}`,
    element: <VoucherTypeParticularMapCreate />
  },
  // {
  //   path: `${PARTICULAR_W_GL_MAP}/${CHEQUE_MODIFY_CREATE}`,
  //   element: <CreateParticularWiseGLMap />
  //   // element: <VoucherParticularGLSubGLMapCreate />
  // },
  {
    path: INTEGRATED_DATA_LIST,
    element: <IntegratedDataList />
  },
  {
    path: 'account-code-setup',
    element: <AccountCodeSetup />
  },
  //#endregion

  /**
   * -------------------- vouchers --------------------
   * **/

  //#region
  {
    // CREATE
    path: 'batch-voucher',
    element: <MultiVoucher365 />
  },
  {
    // View
    path: 'batch-voucher-list',
    element: <Voucher365List />
  },
  {
    // View
    path: 'batch-voucher-list/:id',
    element: <BatchWiseTransactionDetails />
  },
  {
    // CREATE - the single voucher form with no id. Submits through the batch
    // endpoint as a batch of one (see useVoucherSubmit.js); edit stays on
    // `${general_list_path}/:id` below.
    path: general_entry_path,
    element: <JVentry />
  },
  {
    path: `${general_list_path}/:id`,
    element: <JVentry />
  },
  {
    path: general_list_path,
    element: <InvoiceList />
  },

  //#endregion

  //#endregion

  /**
   * -------------------- periodical process --------------------
   * **/

  //#region
  {
    path: 'day-open-close',
    element: <DayOpenClose />
  },
  {
    path: 'fiscal-year-closing',
    element: <FiscalYearClosing />
  },
  {
    path: 'fiscal-year-reopen',
    element: <FiscalYearReopen />
  },
  //#endregion

  //-- report configurations
  {
    path: 'financial-report-caption',
    element: <FinancialReportCaption />
  },
  // -- end report configurations -- //

  /**
   * -------------------- reports --------------------
   * **/

  //#region
  {
    path: 'general-ledger-report',
    element: <LedgerReportGeneral />
  },
  {
    path: 'report-builder',
    element: <ReportBuilder />
  },
  {
    path: CASH_FLOW_REPORT_PATH,
    element: <CashFlowReport />
  },
  {
    path: 'transaction-report',
    element: <TransactionReport />
  },
  {
    path: 'ledger-report',
    element: <LedgerReport />
  },
  {
    path: 'ledger-report-summary',
    element: <LedgerReportSummary />
  },
  {
    path: 'trial-balance-report',
    element: <TrialBalanceReport />
  },
  {
    path: 'financial-report',
    element: <FinancialReport />
  },

  // {
  //   path: 'trial-balance-report/preview',
  //   element: <TrialBalanceReportPreview />
  // },
  // {
  //   path: 'financial-report/preview',
  //   element: <FinancialReportPreview />
  // },
  // {
  //   path: 'ledger-report/preview',
  //   element: <LedgerReportPreview />
  // },
  {
    path: 'income-statement',
    element: <IncomeStatement />
  },
  {
    path: 'balance-sheet',
    element: <BalanceSheet />
  },
  {
    path: 'supplier-wise-balance',
    element: <SupplierWiseBalance />
  },
  {
    path: 'supplier-wise-summary-report',
    element: <SupplierWiseSummaryReport />
  },
  {
    path: 'customer-wise-balance',
    element: <CustomerWiseBalance />
  },
  {
    path: 'customer-wise-summary-report',
    element: <CustomerWiseSummaryReport />
  },
  {
    path: 'employee-wise-balance',
    element: <EmployeeWiseBalance />
  },
  {
    path: 'employee-wise-summary-report',
    element: <EmployeeWiseSummaryReport />
  },
  {
    path: 'payment-receipt-report',
    element: <PaymentReceiptReport />
  },
  //#endregion

  /**
   * -------------------- GL Module --------------------
   * **/

  //#region

  {
    path: 'parent-gl-config',
    element: <ParentGL />
  },
  {
    path: 'voucher-type-wise-gl-mapping',
    // element: <VoucherTypeWiseGLMapping />
    element: <VoucherAccessControl />
  },
  {
    path: 'lock-date',
    element: <LockDate />
  },
  {
    path: 'general-ledger-config',
    element: <SubsidiaryGL />
  },
  {
    path: VOUCHER_TEMPLATE,
    element: <VoucherTemplateList />
  },
  {
    path: NOTIFICATION_GROUP,
    element: <NotificationGroupList />
  },
  {
    path: `${NOTIFICATION_GROUP}/${CHEQUE_MODIFY_CREATE}`,
    element: <NotificationGroupCreateOrUpdate />
  },
  {
    path: `${NOTIFICATION_GROUP}/${CHEQUE_MODIFY_UPDATE}`,
    element: <NotificationGroupCreateOrUpdate />
  },
  {
    path: 'contra-gl-mapping',
    element: <ContraGLMapping />
  },
  {
    path: 'contra-gl-mapping/create',
    element: <ContraGLMappingCreate />
  },
  {
    path: 'chart-of-account',
    element: <ChartOfAccounting />
  },

  //#endregion

  /**
   * -------------------- account payable --------------------
   * **/

  //#region
  {
    path: SUPPLIER_MASTER,
    element: <Supplier />
  },
  {
    path: SUPPLIER_RECON_CONFIG,
    element: <SupplierReconGLconfig />
  },
  {
    path: 'supplier-ledger',
    element: <SupplierLedgerReport />
  },
  //#endregion

  /**
   * -------------------- account receivable --------------------
   * **/

  //#region
  {
    path: CUSTOMER_MASTER,
    element: <Customer />
  },
  {
    path: CUSTOMER_RECON_CONFIG,
    element: <CustomerReconGLconfig />
  },
  {
    path: 'customer-ledger',
    element: <CustomerLedgerReport />
  },
  //#endregion

  /**
   * -------------------- employee --------------------
   * **/

  //#region
  {
    path: EMPLOYEE_MASTER,
    element: <Employee />
  },
  {
    path: EMPLOYEE_RECON_CONFIG,
    element: <EmployeeReconGLconfig />
  },
  //#endregion

  /**
   * -------------------- feeder ledger --------------------
   * **/

  //#region
  {
    path: FEEDER_MASTER,
    element: <Feeder />
  },
  {
    path: FEEDER_RECON_CONFIG,
    element: <FeederReconGLconfig />
  },
  {
    path: FEEDER_WISE_BALANCE,
    element: <FeederWiseBalance />
  },
  {
    path: FEEDER_SUMMARY_REPORT,
    element: <FeederWiseSummaryReport />
  },
  //#endregion

  /**
   * -------------------- cheque management --------------------
   * **/

  //#region
  {
    path: CHEQUE_BANK_LIST,
    element: <BankList />
  },
  {
    path: CHEQUE_BANK_BRANCH,
    element: <BankBranchList />
  },
  {
    path: `${CHEQUE_BANK_BRANCH}/${CHEQUE_MODIFY_CREATE}`,
    element: <BankBranchModify />
  },
  {
    path: `${CHEQUE_BANK_BRANCH}/${CHEQUE_MODIFY_UPDATE}`,
    element: <BankBranchModify />
  },
  {
    path: CHEQUE_BANK_ACCOUNT,
    element: <BankAccountList />
  },
  {
    path: `${CHEQUE_BANK_ACCOUNT}/${CHEQUE_MODIFY_CREATE}`,
    element: <BankAccountModify />
  },
  {
    path: `${CHEQUE_BANK_ACCOUNT}/${CHEQUE_MODIFY_UPDATE}`,
    element: <BankAccountModify />
  },
  {
    path: CHEQUE_QUEUE,
    element: <ChequeQueue />
  },
  {
    path: CHEQUE_PRINTING,
    element: <ChequePrinting />
  },
  {
    path: 'bank-ledger',
    element: <BankLedgerReport />
  },
  {
    path: 'bank-account-wise-summary-report',
    element: <AccountWiseSummaryReport />
  },
  {
    path: 'gateway-bank-account-map',
    element: <GatewayBankAccountMap />
  },
  {
    path: 'payment-gateway',
    element: <PaymentGateway />
  },
  {
    path: 'center-configuration-setup',
    element: <CenterConfigurationSetup />
  },
  {
    path: 'voucher-operation-map',
    element: <VoucherOperationMap />
  },
  {
    path: 'voucher-operation-map/create',
    element: <VoucherOperationMapCreate />
  }
  //#endregion
];

export default AccountingRoutes;

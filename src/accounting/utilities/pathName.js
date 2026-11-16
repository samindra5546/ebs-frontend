// central configuration
export const posting_key_route__path = '/posting-key';
export const periods_route__path = '/periods';
export const spgl_route__path = '/gl-indicator';
export const voucher_category_route__path = '/voucher-category';
export const account_category_route__path = '/account-category';
export const group_wise_customer_code_range_route__path =
  '/group-wise-customer-code-range';
export const group_wise_supplier_code_range_route__path =
  '/group-wise-supplier-code-range';
// Opened to every signed-in user - see statusPage in systemSetupConfig.js.
export const SYSTEM_HEALTH_PATH = 'system-health';
// Departments (api/Department), shared by every module. Moved from the
// requisition module 2026-11-16 (was 'requisition-department-info'); must
// equal the backend menu's frontendRoute. Not '/department' - that is the
// DepartmentSetup page.
export const DEPARTMENT_INFO_PATH = 'department-info';

// The accounting dashboard. Was the app root (`/`) until 2026-10-27; now a
// regular menu route, gated by its own backend menu entry.
export const ACCOUNTING_DASHBOARD_PATH = 'accounting-dashboard';

// ota integration
export const OPERATION = 'operation';
export const VOUCHER_TYPE = 'voucher-type';
export const VOUCHER_PARTICULAR = 'voucher-particular';
export const VOUCHER_TYPE_PARTICULAR = 'voucher-type-coa-map';
export const PARTICULAR_W_GL_MAP = 'particular-wise-gl-map';
export const INTEGRATED_DATA_LIST = 'integrated-data-list';

// reports
export const CASH_FLOW_REPORT_PATH = 'cash-flow-report';
export const CASH_FLOW_REPORT_PREVIEW_PATH = 'cash-flow-report/preview';

//account payable
export const SUPPLIER_MASTER = 'supplier-master';
export const SUPPLIER_RECON_CONFIG = 'supplier-recon-gl-config';

//account receivable
export const CUSTOMER_MASTER = 'customer-master';
export const CUSTOMER_RECON_CONFIG = 'customer-recon-gl-config';

//employee
export const EMPLOYEE_MASTER = 'employee-master';
export const EMPLOYEE_RECON_CONFIG = 'employee-recon-gl-config';

//feeder ledger
export const FEEDER_MASTER = 'feeder-ledger';
export const FEEDER_RECON_CONFIG = 'feeder-recon-config';
export const FEEDER_WISE_BALANCE = 'feeder-wise-balance';
export const FEEDER_SUMMARY_REPORT = 'feeder-summary-report';

//cheque management
export const CHEQUE_MODIFY_CREATE = 'create';
export const CHEQUE_MODIFY_UPDATE = 'update';

export const CHEQUE_BANK_LIST = 'cheque-bank-info';
export const CHEQUE_BANK_BRANCH = 'cheque-bank-branch';
export const CHEQUE_BANK_ACCOUNT = 'cheque-bank-acc';
export const CHEQUE_QUEUE = 'cheque-queue';
export const CHEQUE_PRINTING = 'cheque-printing';

// voucher
export const general_entry_path = '/single-voucher';
export const general_list_path = '/voucher-list';
export const VOUCHER_TEMPLATE = 'voucher-template';
export const NOTIFICATION_GROUP = 'notification-group';

export const gl_summary_report_path = '/ledger-report-summary';
export const trial_balance_path = '/trial-balance-report';

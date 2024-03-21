// voucher
const voucher_route_path__prefix = '/voucher-entry';
export const voucher_entry_route__path = voucher_route_path__prefix;
export const voucher_edit_route__path = `${voucher_entry_route__path}/:id`;
export const voucher_list_route__path = `${voucher_route_path__prefix}/list`;
export const voucher_list_item_view_route__path = `${voucher_route_path__prefix}/list/:id`;

// ota integration
export const COMMON_COA_MAP_PATH = 'common-coa-map';
export const SUPPLIER_COA_MAP_PATH = 'supplier-coa-map';
export const VOUCHER_WISE_PARTICULAR_MAP_PATH = 'voucher-wise-particular-map';
export const CHART_OF_PARENT_ACCOUNT_MAP_PATH = 'chart-of-parent-account-map';
export const SERVICE_WISE_SUBSIDIARY_GL_MAPPING_FOR_OTHER_SERVICE_PATH =
  'service-wise-subsidiary-gl-mapping-for-other-service';
export const OPERATION = 'operation';
export const VOUCHER_TYPE = 'voucher-type';
export const VOUCHER_PARTICULAR = 'voucher-particular';
export const VOUCHER_TYPE_PARTICULAR = 'voucher-type-particular-map';
export const COMP_COMM_GL = 'companies-common-gl';
export const PARTICULAR_W_GL_MAP = 'particular-wise-gl-map';
export const PARTICULAR_WISE_GL_CREATE_AND_MAP = 'particular-wise-gl-create-map';

// reports
export const CASH_FLOW_REPORT_PATH = 'cash-flow-report';
export const CASH_FLOW_REPORT_PREVIEW_PATH = 'cash-flow-report/preview';

//cheque management
export const CHEQUE_MODIFY_CREATE = 'create';
export const CHEQUE_MODIFY_UPDATE = 'update';

export const CHEQUE_BANK_LIST = 'cheque-bank-info';
export const CHEQUE_BANK_BRANCH = 'cheque-bank-branch';
export const CHEQUE_BANK_ACCOUNT = 'cheque-bank-acc';
export const CHEQUE_QUEUE = 'cheque-queue';


const ApiPrefix = 'api';
const USER__BASE_API_URL = `${ApiPrefix}/User`;
const CURRENCY_INFORMATION__BASE_API_URL = `${ApiPrefix}/CurrencyInformation`;
const REQUISITION__BASE_API_URL = `${ApiPrefix}/requisition`;
const UNIT_BASE_API_URL = `${ApiPrefix}/Unit`;

export const API = {
  // -- user --
  GET_USER_DROPDOWN__URL: `${USER__BASE_API_URL}/DropdownForUsers`,
  GET_USER_BY_NAME: `${USER__BASE_API_URL}/GetByUserName`,

  // -- currency --
  GET_CURRENCY_INFORMATION_DROPDOWN__URL: `${CURRENCY_INFORMATION__BASE_API_URL}/GetDropdownForCurrency`,

  // -- configuration --
  ADD_NEW_MAP: `${ApiPrefix}/ApproverUser/Add`,
  GET_ALL_MAP_LIST: `${ApiPrefix}/ApproverUser/GetAll`,
  UPDATE_MAP: `${ApiPrefix}/ApproverUser/Update`,
  DELETE_MAP: `${ApiPrefix}/ApproverUser/Delete`,

  GET_ALL_REQUISITION_CONFIG: `${ApiPrefix}/RequisitionConfiguration/GetAll`,
  UPDATE_REQUISITION_CONFIG: `${ApiPrefix}/RequisitionConfiguration/Update`,
  ADD_REQUISITION_CONFIG: `${ApiPrefix}/RequisitionConfiguration/Add`,
  // Add + remove in ONE call: { addItems: [...], deleteIds: [...] }. Used by
  // both the create and the update screen (replaces Add / Update above).
  // Removes a whole config (every user of one department + type):
  // DELETE ?departmentId=&userType=
  DELETE_REQUISITION_CONFIG: `${ApiPrefix}/RequisitionConfiguration/Delete`,
  REQUISITION_CONFIG_MAPPING: `${ApiPrefix}/RequisitionConfiguration/RequisitionConfigurationMapping`,

  // -- requisition --
  GET_REQUISITION_TYPE_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/DropdownForRequisitionTypes`,
  GET_PARTNER_TYPE_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/DropdownForPartnerTypes`,
  // Advance Purpose dropdown ({ id, name } rows).
  GET_ADVANCE_PURPOSE_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/DropdownForAdvancePurposes`,
  // Approved requisitions to reference (Purchase Reference); send
  // `requisitionType` as the query param.
  GET_APPROVED_REQUISITION_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/DropdownForApprovedRequisition`,
  GET_REQUISITION_PRIORITY_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/DropdownForPriority`,
  GET_REQUISITION_REPORT: `${REQUISITION__BASE_API_URL}/RequisitionReport`,

  GET_APPROVER_USERS: `${ApiPrefix}/ApproverUser/GetDropdownForApprovers`,
  GET_NOTIFY_TO_USERS: `${ApiPrefix}/ApproverUser/GetDropdownForNotifiers`,

  // CRUD
  // -- create
  // create new
  CREATE_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/Add`,
  SEND_FOR_APPROVAL__URL: `${REQUISITION__BASE_API_URL}/SendForApporval`,

  // get dropdown api's start ** //
  GET_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/Get`, // get by id
  GET_REQUISITION_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/GetDropDownForRequisition`,
  GET_REQUISITION_STATUS_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/DropdownForStatusType`,
  // get dropdown api's end ** //

  // get all requisition data
  GET_ALL_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/GetAll`,
  GET_DASHBOARD_STATUS_COUNT: `${REQUISITION__BASE_API_URL}/GetRequistionStatusCount`,
  // update requisition
  UPDATE_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/Update`,

  // -- attachment --
  // create attachment
  CREATE_REQUISITION_ATTACHMENT__URL: `${REQUISITION__BASE_API_URL}/AddRequisitionAttachments`,
  // update attachment
  UPDATE_REQUISITION_ATTACHMENT__URL: `${REQUISITION__BASE_API_URL}/UpdateRequisitionAttachments`,
  // approve status for requisition
  APPROVE_STATUS_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/UpdateRequisitionStatus`,

  GET_ATTACHMENT_BY_ID: `${REQUISITION__BASE_API_URL}/GetAttachmentByRequisition`,

  DROPDOWN_FOR_UNIT: `${REQUISITION__BASE_API_URL}/DropdownForUnit`,
  DELETE_REQUISTION_DRAFTED: `${REQUISITION__BASE_API_URL}/Delete`,

  // --- Product ---
  // Server-side search for the detail rows' Product autocomplete.
  // GET ?Keyword=(1-100 chars)&PageNumber=(>=1)&PageSize=(1-50)
  PRODUCT_SEARCH__URL: `${ApiPrefix}/Product/Search`,

  // --- Unit ---
  UNIT_LIST: `${UNIT_BASE_API_URL}/GetAll`,
  CREATE_UNIT_URL: `${UNIT_BASE_API_URL}/Add`,
  UPDATE_UNIT_URL: `${UNIT_BASE_API_URL}/Update`,
  DELETE_UNIT_URL: `${UNIT_BASE_API_URL}/Delete`
};


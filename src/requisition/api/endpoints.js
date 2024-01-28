const ApiPrefix = 'api';
const USER__BASE_API_URL = `${ApiPrefix}/User`;
const CURRENCY_INFORMATION__BASE_API_URL = `${ApiPrefix}/CurrencyInformation`;
const REQUISITION__BASE_API_URL = `${ApiPrefix}/Requisition`

export const API = {
  // -- user -- 
  GET_USER_DROPDOWN__URL: `${USER__BASE_API_URL}/DropdownForUsers`,
  GET_USER_BY_NAME: `${USER__BASE_API_URL}/GetByUserName`,

  // -- currency --
  GET_CURRENCY_INFORMATION_DROPDOWN__URL: `${CURRENCY_INFORMATION__BASE_API_URL}/GetDropdownForCurrency`,


  // -- requisition --
  GET_REQUISITION_TYPE_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/DropdownForRequisitionTypes`,
  GET_REQUISITION_PRIORITY_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/DropdownForPriority`,

  // CRUD
  CREATE_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/Add`, // create new
  GET_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/Get`, // get by id
  GET_REQUISITION_DROPDOWN__URL: `${REQUISITION__BASE_API_URL}/GetDropDownForRequisition`,
  GET_ALL_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/GetAll`, // get all
  // -- attachemnt --
  CREATE_REQUISITION_ATTACHMENT__URL: `${REQUISITION__BASE_API_URL}/AddRequisitionAttachments`,
}
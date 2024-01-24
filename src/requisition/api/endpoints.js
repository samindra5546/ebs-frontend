const ApiPrefix = 'api';
const USER__BASE_API_URL = `${ApiPrefix}/User`;
const CURRENCY_INFORMATION__BASE_API_URL = `${ApiPrefix}/CurrencyInformation`;
const REQUISITION__BASE_API_URL = `${ApiPrefix}/Requisition`

export const API = {
  // -- user -- 
  GET_USER_DROPDOWN__URL: `${USER__BASE_API_URL}/DropdownForUsers`,

  // -- currency --
  GET_CURRENCY_INFORMATION_DROPDOWN__URL: `${CURRENCY_INFORMATION__BASE_API_URL}/GetDropdownForCurrency`,


  // -- requisition --
  CREATE_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/Add`, // create new
  GET_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/Get`, // get by id
  GET_ALL_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/GetAll`, // get all
  // -- attachemnt --
  CREATE_REQUISITION_ATTACHMENT__URL: `${REQUISITION__BASE_API_URL}/AddRequisitionAttachments`,
}
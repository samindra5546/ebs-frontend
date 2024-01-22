const ApiPrefix = 'api';
const CURRENCY_INFORMATION__BASE_API_URL = `${ApiPrefix}/CurrencyInformation`;
const REQUISITION__BASE_API_URL = `${ApiPrefix}/Requisition`

export const API = {
  // -- currency --
  GET_CURRENCY_INFORMATION_DROPDOWN__URL: `${CURRENCY_INFORMATION__BASE_API_URL}/GetDropdownForCurrency`,

  // -- requisition --
  CREATE_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/Add`, // create new
  GET_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/Get`, // get by id
  GET_ALL_REQUISITION__URL: `${REQUISITION__BASE_API_URL}/GetAll`, // get all
}
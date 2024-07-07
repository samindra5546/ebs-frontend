const ApiPrefix = 'api';

export const API = {
  ChartOfParentAccountGetByGLCodeAndTypeId: `${ApiPrefix}/ChartOfParentAccount/GetByGLCodeAndTypeId`, // get
  //Category CRUD
  ADD_CATEGORY: `${ApiPrefix}/Category/Add`,
  CATEGORY_LIST: `${ApiPrefix}/Category/GetAll`,
  UPDATE_CATEGORY: `${ApiPrefix}/Category/Update`,
  DEL_CATEGORY: `${ApiPrefix}/Category/Delete`,
  DROPDOWN_CATEGORY: `${ApiPrefix}/Category/DropdownForCategories`,
  EXCEL_BANK: `${ApiPrefix}/Bank/ExportExcel`,
  GetParentGlById: `${ApiPrefix}/ChartOfParentAccount/Get`
};


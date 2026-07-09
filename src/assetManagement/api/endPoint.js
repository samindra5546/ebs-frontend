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
  GetParentGlById: `${ApiPrefix}/ChartOfParentAccount/Get`,

  //Sub Category CRUD
  SUB_CATEGORY_LIST: `${ApiPrefix}/SubCategory/GetAll`,
  CATEGORY_DROPDOWN_LIST: `${ApiPrefix}/Category/DropdownForCategories`,
  GlCode: `${ApiPrefix}/ChartofAccount/GetByGLCode`,
  ADD_SUB_CATEGORY: `${ApiPrefix}/SubCategory/Add`,
  DEL_SUB_CATEGORY: `${ApiPrefix}/SubCategory/Delete`,
  UPDATE_SUB_CATEGORY: `${ApiPrefix}/SubCategory/Update`,

  //Supplier CRUD

  SUPPLIER_LIST: `${ApiPrefix}/Supplier/GetAll`,
  ADD_SUPPLIER: `${ApiPrefix}/Supplier/Add`,
  DEL_SUPPLIER: `${ApiPrefix}/Supplier/Delete`,
  UPDATE_SUPPLIER: `${ApiPrefix}/Supplier/Update`,

  //UnitOfMeasurement CRUD

  UNIT_OF_MEASUREMENT_LIST: `${ApiPrefix}/UnitOfMeasurement/GetAll`,
  ADD_UNIT_OF_MEASUREMENT: `${ApiPrefix}/UnitOfMeasurement/Add`,
  DEL_UNIT_OF_MEASUREMENT: `${ApiPrefix}/UnitOfMeasurement/Delete`,
  UPDATE_UNIT_OF_MEASUREMENT: `${ApiPrefix}/UnitOfMeasurement/Update`,
  SUB_CATEGORY_DROPDOWN_LIST: `${ApiPrefix}/SubCategory/DropdownForSubCategories`,

  //Depreciation Rule CRUD
  DEPRECIATION_RULE_LIST: `${ApiPrefix}/DepreciationRule/GetAll`,
  ADD_DEPRECIATION_RULE: `${ApiPrefix}/DepreciationRule/Add`,
  POSTING_TYPE_DROPDOWN: `${ApiPrefix}/DepreciationRule/PostingTypeDropdown`,

  //Depreciation Rule dropdown sources
  ASSET_GROUP_DROPDOWN: `${ApiPrefix}/AssetGroup/Dropdown`,
  ASSET_GROUP_GET: `${ApiPrefix}/AssetGroup/Get`,
  FINANCIAL_YEAR_DROPDOWN: `${ApiPrefix}/FinancialYear/DropdownForFinancialYears`,
  DEPRECIATION_METHOD_DROPDOWN: `${ApiPrefix}/DepreciationMethod/DepreciationMethodDropdown`
};


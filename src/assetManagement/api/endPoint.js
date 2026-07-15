const ApiPrefix = 'api';

export const API = {
  //Asset Gr
  AssetGroup_Tree: `${ApiPrefix}/AssetGroup/Tree`,
  CreateAssetGroup_Tree: `${ApiPrefix}/ChartofAccount/GetChartOfAccountAssetTree`,
  ADD_ASSET_GROUP: `${ApiPrefix}/AssetGroup/Add`,
  DEL_ASSET_GROUP: `${ApiPrefix}/AssetGroup/Delete`,

  //Depreciation Rule CRUD
  LIST: `${ApiPrefix}/DepreciationRule/GetAll`,
  ADD_DEPRECIATION_RULE: `${ApiPrefix}/DepreciationRule/Add`,
  POSTING_TYPE_DROPDOWN: `${ApiPrefix}/DepreciationRule/PostingTypeDropdown`,

  //Depreciation Rule dropdown sources
  ASSET_GROUP_DROPDOWN: `${ApiPrefix}/AssetGroup/Dropdown`,
  ASSET_GROUP_GET: `${ApiPrefix}/AssetGroup/Get`,
  FINANCIAL_YEAR_DROPDOWN: `${ApiPrefix}/FinancialYear/DropdownForFinancialYears`,
  DEPRECIATION_METHOD_DROPDOWN: `${ApiPrefix}/DepreciationMethod/DepreciationMethodDropdown`,

  //Asset Registration CRUD
  ASSET_REGISTRATION_LIST: `${ApiPrefix}/AssetRegistration/GetAll`
};


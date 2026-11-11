const ApiPrefix = 'api';

export const API = {
  //Asset Gr
  AssetGroup_Tree: `${ApiPrefix}/AssetGroup/Tree`,
  CreateAssetGroup_Tree: `${ApiPrefix}/ChartofAccount/GetChartOfAccountAssetTree`,
  ADD_ASSET_GROUP: `${ApiPrefix}/AssetGroup/Add`,
  UPDATE_ASSET_GROUP: `${ApiPrefix}/AssetGroup/Update`,
  DEL_ASSET_GROUP: `${ApiPrefix}/AssetGroup/Delete`,

  //Depreciation Rule CRUD
  LIST: `${ApiPrefix}/DepreciationRule/GetAll`,
  ADD_DEPRECIATION_RULE: `${ApiPrefix}/DepreciationRule/Add`,
  DEPRECIATION_RULE_GET: `${ApiPrefix}/DepreciationRule/Get`,
  POSTING_TYPE_DROPDOWN: `${ApiPrefix}/DepreciationRule/PostingTypeDropdown`,

  //Depreciation Rule dropdown sources
  ASSET_GROUP_DROPDOWN: `${ApiPrefix}/AssetGroup/Dropdown`,
  ASSET_GROUP_GET: `${ApiPrefix}/AssetGroup/Get`,
  FINANCIAL_YEAR_DROPDOWN: `${ApiPrefix}/FinancialYear/DropdownForFinancialYears`,
  DEPRECIATION_METHOD_DROPDOWN: `${ApiPrefix}/DepreciationMethod/DepreciationMethodDropdown`,

  //Asset Registration CRUD
  ASSET_REGISTRATION_LIST: `${ApiPrefix}/AssetRegistration/GetAll`,
  ASSET_REGISTRATION_REGISTER: `${ApiPrefix}/AssetRegistration/Add`,
  ASSET_REGISTRATION_GET: `${ApiPrefix}/AssetRegistration/Get`,
  ASSET_REGISTRATION_UPDATE: `${ApiPrefix}/AssetRegistration/Update`,
  ASSET_REGISTRATION_GET_ASSET_DETAIL_COST: `${ApiPrefix}/AssetRegistration/GetAssetDetailCost`,

  ASSET_OTHER_COST_PREVIEW: `${ApiPrefix}/AssetOtherCost/Preview`,
  ASSET_OTHER_COST_SUBMIT: `${ApiPrefix}/AssetOtherCost/Submit`,
  ASSET_OTHER_COST_LIST: `${ApiPrefix}/AssetOtherCost/GetAll`,
  ASSET_OTHER_COST_GET: `${ApiPrefix}/AssetOtherCost/Get`,
  ASSET_OTHER_COST_GET_BY_UNIT: `${ApiPrefix}/AssetOtherCost/GetByUnit`,
  ASSET_REGISTRATION_WIP_TO_ASSET: `${ApiPrefix}/AssetRegistration/WIPToAssetRegister`,
  ASSET_REGISTRATION_WIP_TO_ASSET_PREVIEW: `${ApiPrefix}/AssetRegistration/WIPToAssetRegisterPreview`,

  //Asset Registration dropdown sources / cascades
  ASSET_REGISTRATION_ASSET_GROUP_DROPDOWN: `${ApiPrefix}/AssetGroup/DropdownByType`,
  ASSET_REGISTRATION_GL_BY_GROUP: `${ApiPrefix}/AssetGroup/GetGlByAssetGroup`,
  ASSET_REGISTRATION_DEPRECIATION_BY_GROUP: `${ApiPrefix}/DepreciationRule/DepreciationRuleByGroup`,
  ASSET_REGISTRATION_PAYMENT_MODE_DROPDOWN: `${ApiPrefix}/AssetRegistration/PaymentModeDropdown`,
  ASSET_REGISTRATION_ASSET_NAME_DROPDOWN: `${ApiPrefix}/AssetRegistration/AssetNameDropdown`,
  DISPOSABLE_ASSET_REGISTRATION_DROPDOWN: `${ApiPrefix}/AssetRegistration/EffectiveAssetRegistrationDropdown`,
  ASSET_REGISTRATION_DROPDOWN: `${ApiPrefix}/AssetRegistration/AssetRegistrationDropdown`,
  DISPOSABLE_ASSET_UNIT_DROPDOWN: `${ApiPrefix}/AssetRegistration/EffectiveAssetUnitDropdown`,

  //Shared master data (same backend as accounting)
  SUPPLIER_DROPDOWN: `${ApiPrefix}/Supplier/GetDropdownForSupplier`,

  //Asset Allocation
  ASSET_ALLOCATION_LIST: `${ApiPrefix}/AssetAllocationEmployee/GetAll`,
  ASSET_ALLOCATION_ADD: `${ApiPrefix}/AssetAllocationEmployee/Add`,
  ASSET_ALLOCATION_UPDATE: `${ApiPrefix}/AssetAllocationEmployee/Update`,
  ASSET_ALLOCATION_DELETE: `${ApiPrefix}/AssetAllocationEmployee/Delete`,
  ASSET_ALLOCATION_GET: `${ApiPrefix}/AssetAllocationEmployee/Get`,
  ASSET_ALLOCATION_STATUS_DROPDOWN: `${ApiPrefix}/AssetAllocationEmployee/StatusDropdown`,
  ASSET_INFO_BY_REGISTRATION_DETAIL: `${ApiPrefix}/AssetInfo/GetByAssetRegistrationDetail`,
  //    ASSET_INFO_BY_GROUP: `${ApiPrefix}/AssetInfo/GetByAssetGroup`,

  //Asset Disposal
  ASSET_DISPOSAL_LIST: `${ApiPrefix}/AssetDisposal/GetAll`,
  ASSET_DISPOSAL_GET: `${ApiPrefix}/AssetDisposal/Get`,
  ASSET_DISPOSAL_PREVIEW: `${ApiPrefix}/AssetDisposal/Preview`,
  ASSET_DISPOSAL_SUBMIT: `${ApiPrefix}/AssetDisposal/Submit`,
  ASSET_DISPOSAL_METHOD_DROPDOWN: `${ApiPrefix}/AssetDisposal/AssetDisposalMethodDropdown`,
  ASSET_SALE_PAYMENT_TYPE_DROPDOWN: `${ApiPrefix}/AssetDisposal/AssetSalePaymentTypeDropdown`,

  //Asset Revaluation
  ASSET_REVALUATION_LIST: `${ApiPrefix}/AssetRevaluation/GetAll`,
  ASSET_REVALUATION_GET: `${ApiPrefix}/AssetRevaluation/Get`,
  ASSET_REVALUATION_GET_BY_UNIT: `${ApiPrefix}/AssetRevaluation/GetByUnit`,
  ASSET_REVALUATION_PREVIEW: `${ApiPrefix}/AssetRevaluation/Preview`,
  ASSET_REVALUATION_SUBMIT: `${ApiPrefix}/AssetRevaluation/Submit`,
  ASSET_REVALUATION_TYPE_DROPDOWN: `${ApiPrefix}/AssetRevaluation/RevaluationTypeDropdown`,
  ASSET_VALUATION_BASIS_DROPDOWN: `${ApiPrefix}/AssetRevaluation/ValuationBasisDropdown`,

  //Asset Maintenance
  ASSET_MAINTENANCE_LIST: `${ApiPrefix}/AssetMaintenance/GetAll`,
  ASSET_MAINTENANCE_GET: `${ApiPrefix}/AssetMaintenance/Get`,
  ASSET_MAINTENANCE_GET_BY_UNIT: `${ApiPrefix}/AssetMaintenance/GetByUnit`,
  ASSET_MAINTENANCE_ADD: `${ApiPrefix}/AssetMaintenance/Add`,
  ASSET_MAINTENANCE_UPDATE: `${ApiPrefix}/AssetMaintenance/Update`,
  ASSET_MAINTENANCE_PREVIEW_VOUCHER: `${ApiPrefix}/AssetMaintenance/PreviewVoucher`,
  ASSET_MAINTENANCE_TYPE_DROPDOWN: `${ApiPrefix}/AssetMaintenance/MaintenanceTypeDropdown`,
  ASSET_MAINTENANCE_WORK_ORDER_STATUS_DROPDOWN: `${ApiPrefix}/AssetMaintenance/WorkOrderStatusDropdown`,
  ASSET_MAINTENANCE_UNIT_DROPDOWN: `${ApiPrefix}/AssetMaintenance/AssetUnitsForMaintenance`,

  //WIP Registration
  WIP_REGISTRATION_LIST: `${ApiPrefix}/WIPRegistration/GetAll`,
  WIP_REGISTRATION_GET: `${ApiPrefix}/WIPRegistration/Get`,
  WIP_REGISTRATION_DROPDOWN: `${ApiPrefix}/WIPRegistration/Dropdown`,
  WIP_REGISTRATION_PREPARE_TRANSACTION: `${ApiPrefix}/WIPRegistration/PrepareTransaction`,
  WIP_REGISTRATION_CONFIRM: `${ApiPrefix}/WIPRegistration/Confirm`,

  //Asset List
  ASSET_LIST_TREE: `${ApiPrefix}/AssetRegistration/AssetTree`,
  ASSET_LIST_TREE_DETAILS: `${ApiPrefix}/AssetRegistration/AssetTreeDetails`,

  //Asset Details Report
  ASSET_DETAILS_REPORT_LIST: `${ApiPrefix}/AssetReport/Details`,
  ASSET_STATUS_DROPDOWN: `${ApiPrefix}/AssetRegistration/AssetStatusDropdown`,

  //Asset Maintenance Report
  ASSET_MAINTENANCE_REPORT: `${ApiPrefix}/AssetReport/Maintenance`,

  //Asset Disposal Report - one row per disposed UNIT, plus `totals` over the
  // whole filtered result (not just the page).
  ASSET_DISPOSAL_REPORT: `${ApiPrefix}/AssetReport/Disposal`,

  //Asset Schedule Report
  ASSET_SCHEDULE_REPORT: `${ApiPrefix}/AssetReport/Schedule`,

  // Depreciation & Amortization
  // NOTE: best-guess endpoint names, backend contract not yet confirmed —
  // update these once the real paths/payload shapes are provided.
  // DEPRECIATION_SCHEDULER_SUMMARY: `${ApiPrefix}/DepreciationScheduler/Summary`,
  DEPRECIATION_SCHEDULER_GET_BY_UNIT: `${ApiPrefix}/DepreciationScheduler/GetByUnit`,
  DEPRECIATION_SCHEDULER_RUN: `${ApiPrefix}/DepreciationScheduler/Run`,
  DEPRECIATION_SCHEDULER_SUBMIT: `${ApiPrefix}/DepreciationScheduler/Submit`,
  DEPRECIATION_SCHEDULER_RUN_HISTORY_LIST: `${ApiPrefix}/DepreciationScheduler/GetAll`,
  DEPRECIATION_SCHEDULER_GET_BY_ID: `${ApiPrefix}/DepreciationScheduler/GetById`,

  //Asset Data Upload
  ASSET_DATA_UPLOAD_DROPDOWN: `${ApiPrefix}/AssetDataUpload/GetDropdownForExcel`,
  ASSET_DATA_UPLOAD_TEMPLATE: `${ApiPrefix}/AssetDataUpload/ExcelFormatDownload`,
  ASSET_DATA_UPLOAD_COLUMN_HEADER: `${ApiPrefix}/AssetDataUpload/GetColumnHeader`,
  ASSET_DATA_UPLOAD_COLUMN_MAPPING_SAVE: `${ApiPrefix}/AssetDataUpload/columnMappingOrderSave`,
  ASSET_DATA_UPLOAD_FILE: `${ApiPrefix}/AssetDataUpload/UploadExcelFile`,
  ERROR_LOG: `${ApiPrefix}/ErrorLog`
};

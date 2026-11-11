// --- third-party packages ---
import React from 'react';
import { lazy } from '@loadable/component';

const AssetGroupList = lazy(() => import('./pages/AssetGroup/AssetGroupList'));
const AssetGroupCreate = lazy(
  () => import('./pages/AssetGroup/AssetGroupCreate')
);
const AssetGroupUpdate = lazy(
  () => import('./pages/AssetGroup/AssetGroupUpdate')
);

const AssetDepreciationRulesList = lazy(
  () => import('./pages/AssetDepreciationRules/AssetDepreciationRulesList')
);
const DepreciationRuleCreateOrModify = lazy(
  () => import('./pages/AssetDepreciationRules/DepreciationRuleCreateOrModify')
);
const DepreciationRuleDetails = lazy(
  () => import('./pages/AssetDepreciationRules/DepreciationRuleDetails')
);
const AssetRegistration = lazy(
  () => import('./pages/AssetRegistration/AssetRegistration')
);
const AssetRegistrationCreate = lazy(
  () => import('./pages/AssetRegistration/AssetRegistrationCreate')
);
const AssetRegistrationDetails = lazy(
  () => import('./pages/AssetRegistration/AssetRegistrationDetails')
);
const AssetRegistrationUpdate = lazy(
  () => import('./pages/AssetRegistration/AssetRegistrationUpdate')
);
const AssetRegistrationOtherCost = lazy(
  () => import('./pages/AssetRegistration/AssetRegistrationOtherCost')
);
const AssetOtherCostHistory = lazy(
  () => import('./pages/AssetRegistration/AssetOtherCostHistory')
);
const DepreciationRunDetails = lazy(
  () => import('./pages/DepreciationAmortization/DepreciationRunDetails')
);
const DepreciationAmortizationScheduler = lazy(
  () =>
    import('./pages/DepreciationAmortization/DepreciationAmortizationScheduler')
);
const AssetDetailsReport = lazy(
  () => import('./pages/AssetDetailsReport/AssetDetailsReport')
);
const AssetMaintenanceReport = lazy(
  () => import('./pages/AssetMaintenanceReport/AssetMaintenanceReport')
);
const AssetDisposalReport = lazy(
  () => import('./pages/AssetDisposalReport/AssetDisposalReport')
);
const AssetScheduleReport = lazy(
  () => import('./pages/AssetScheduleReport/AssetScheduleReport')
);
const AssetDataUpload = lazy(
  () => import('./pages/AssetDataUpload/AssetDataUpload')
);
const AssetAllocation = lazy(
  () => import('./pages/AssetAllocation/AssetAllocation')
);
const AssetAllocationCreateOrModify = lazy(
  () => import('./pages/AssetAllocation/AssetAllocationCreateOrModify')
);
const AssetDisposal = lazy(() => import('./pages/AssetDisposal/AssetDisposal'));
const AssetDisposalCreate = lazy(
  () => import('./pages/AssetDisposal/AssetDisposalCreate')
);
const AssetDisposalDetails = lazy(
  () => import('./pages/AssetDisposal/AssetDisposalDetails')
);
const AssetRevaluation = lazy(
  () => import('./pages/AssetRevaluation/AssetRevaluation')
);
const AssetRevaluationCreate = lazy(
  () => import('./pages/AssetRevaluation/AssetRevaluationCreate')
);
const AssetRevaluationDetails = lazy(
  () => import('./pages/AssetRevaluation/AssetRevaluationDetails')
);
const AssetMaintenance = lazy(
  () => import('./pages/AssetMaintenance/AssetMaintenance')
);
const AssetMaintenanceCreateOrModify = lazy(
  () => import('./pages/AssetMaintenance/AssetMaintenanceCreateOrModify')
);
const AssetMaintenanceDetails = lazy(
  () => import('./pages/AssetMaintenance/AssetMaintenanceDetails')
);
const WIPRegistration = lazy(
  () => import('./pages/WIPRegistration/WIPRegistration')
);
const WIPRegistrationCreate = lazy(
  () => import('./pages/WIPRegistration/WIPRegistrationCreate')
);
const WIPRegistrationUpdate = lazy(
  () => import('./pages/WIPRegistration/WIPRegistrationUpdate')
);
const WIPRegistrationDetails = lazy(
  () => import('./pages/WIPRegistration/WIPRegistrationDetails')
);
const AssetList = lazy(() => import('./pages/AssetList/AssetList'));
const AssetListDetails = lazy(
  () => import('./pages/AssetList/AssetListDetails')
);
const AssetUnitRecords = lazy(
  () => import('./pages/AssetList/AssetUnitRecords')
);
const AssetManagementRoutes = [
  {
    path: 'asset-group',
    element: <AssetGroupList />
  },
  {
    path: 'asset-group/create',
    element: <AssetGroupCreate />
  },
  {
    path: 'asset-group/update',
    element: <AssetGroupUpdate />
  },
  {
    path: 'asset-depreciation-rules',
    element: <AssetDepreciationRulesList />
  },
  {
    path: 'asset-depreciation-rules/create',
    element: <DepreciationRuleCreateOrModify />
  },
  {
    path: 'asset-depreciation-rules/details',
    element: <DepreciationRuleDetails />
  },
  {
    path: 'asset-registration',
    element: <AssetRegistration />
  },
  {
    path: 'asset-registration/create',
    element: <AssetRegistrationCreate />
  },
  {
    path: 'asset-registration/details',
    element: <AssetRegistrationDetails />
  },
  {
    path: 'asset-registration/update',
    element: <AssetRegistrationUpdate />
  },
  {
    path: 'asset-registration/other-cost',
    element: <AssetRegistrationOtherCost />
  },
  {
    path: 'asset-registration/other-cost-history',
    element: <AssetOtherCostHistory />
  },
  {
    path: 'depreciation-amortization',
    element: <DepreciationAmortizationScheduler />
  },
  {
    path: 'depreciation-amortization/details',
    element: <DepreciationRunDetails />
  },
  {
    path: 'asset-allocation',
    element: <AssetAllocation />
  },
  {
    path: 'asset-allocation/create',
    element: <AssetAllocationCreateOrModify />
  },
  {
    path: 'asset-allocation/update',
    element: <AssetAllocationCreateOrModify />
  },
  {
    path: 'asset-disposal',
    element: <AssetDisposal />
  },
  {
    path: 'asset-disposal/create',
    element: <AssetDisposalCreate />
  },
  {
    path: 'asset-disposal/details',
    element: <AssetDisposalDetails />
  },
  {
    path: 'asset-revaluation',
    element: <AssetRevaluation />
  },
  {
    path: 'asset-revaluation/create',
    element: <AssetRevaluationCreate />
  },
  {
    path: 'asset-revaluation/details',
    element: <AssetRevaluationDetails />
  },
  {
    path: 'asset-maintenance',
    element: <AssetMaintenance />
  },
  {
    path: 'asset-maintenance/create',
    element: <AssetMaintenanceCreateOrModify />
  },
  {
    path: 'asset-maintenance/update',
    element: <AssetMaintenanceCreateOrModify />
  },
  {
    path: 'asset-maintenance/details',
    element: <AssetMaintenanceDetails />
  },
  {
    path: 'asset-renovation',
    element: <WIPRegistration />
  },
  {
    path: 'asset-renovation/create',
    element: <WIPRegistrationCreate />
  },
  {
    path: 'asset-renovation/update',
    element: <WIPRegistrationUpdate />
  },
  {
    path: 'asset-renovation/details',
    element: <WIPRegistrationDetails />
  },
  {
    path: 'asset-list',
    element: <AssetList />
  },
  {
    path: 'asset-list/details',
    element: <AssetListDetails />
  },
  {
    path: 'asset-list/unit/:type',
    element: <AssetUnitRecords />
  },
  {
    path: 'asset-details-report',
    element: <AssetDetailsReport />
  },
  {
    path: 'asset-maintenance-report',
    element: <AssetMaintenanceReport />
  },
  {
    path: 'asset-disposal-report',
    element: <AssetDisposalReport />
  },
  {
    path: 'asset-schedule-report',
    element: <AssetScheduleReport />
  },
  {
    path: 'asset-data-upload',
    element: <AssetDataUpload />
  }
];

export default AssetManagementRoutes;

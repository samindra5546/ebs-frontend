import React from 'react';
import { lazy } from '@loadable/component';

const AssetGroupList = lazy(() => import('./pages/AssetGroup/AssetGroupList'));

const AssetDepreciationRulesList = lazy(
  () => import('./pages/AssetDepreciationRules/AssetDepreciationRulesList')
);
const DepreciationRuleCreateOrModify = lazy(
  () => import('./pages/AssetDepreciationRules/DepreciationRuleCreateOrModify')
);
const DepreciationRuleDetails = lazy(
  () => import('./pages/AssetDepreciationRules/DepreciationRuleDetails')
);

const AssetManagementRoutes = [
  {
    path: 'asset-group',
    element: <AssetGroupList />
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
  }
];

export default AssetManagementRoutes;


import { lazy } from '@loadable/component';
import React from 'react';

const CategoryList = lazy(
  () => import('./pages/AssetConfiguration/CategoryList')
);
const CategoryCreateOrModify = lazy(
  () => import('./components/CategoryCreateOrModify')
);

const SubCategoryList = lazy(
  () => import('./pages/AssetConfiguration/SubCategoryList')
);
const SubCategoryCreateOrModify = lazy(
  () => import('./components/SubCategoryCreateOrModify')
);

const SupplierList = lazy(
  () => import('./pages/AssetConfiguration/SupplierList')
);
const SupplierCreateOrModify = lazy(
  () => import('./components/SupplierCreateOrModify')
);

const UnitOfMeasurementList = lazy(
  () => import('./pages/AssetConfiguration/UnitOfMeasurementList')
);
const UnitOfMeasurementCreateOrModify = lazy(
  () => import('./components/UnitOfMeasurementCreateOrModify')
);

const AssetManagementList = lazy(
  () => import('./pages/AssetConfiguration/AssetManagementList')
);

const AssetDepreciationRulesList = lazy(
  () => import('./pages/AssetDepreciationRules/AssetDepreciationRulesList')
);
const DepreciationRuleCreateOrModify = lazy(
  () => import('./components/DepreciationRuleCreateOrModify')
);
const DepreciationRuleDetails = lazy(
  () => import('./components/DepreciationRuleDetails')
);

const AssetManagementRoutes = [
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
    path: 'asset-category',
    element: <CategoryList />
  },
  {
    path: 'asset-category/create',
    element: <CategoryCreateOrModify />
  },
  {
    path: 'asset-category/update',
    element: <CategoryCreateOrModify />
  },
  {
    path: 'asset-sub-category',
    element: <SubCategoryList />
  },
  {
    path: 'asset-sub-category/create',
    element: <SubCategoryCreateOrModify />
  },
  {
    path: 'asset-sub-category/update',
    element: <SubCategoryCreateOrModify />
  },
  {
    path: 'asset-supplier',
    element: <SupplierList />
  },
  {
    path: 'asset-supplier/create',
    element: <SupplierCreateOrModify />
  },
  {
    path: 'asset-supplier/update',
    element: <SupplierCreateOrModify />
  },
  {
    path: 'asset-unitofmeasurement',
    element: <UnitOfMeasurementList />
  },
  {
    path: 'asset-unitofmeasurement/create',
    element: <UnitOfMeasurementCreateOrModify />
  },
  {
    path: 'asset-unitofmeasurement/update',
    element: <UnitOfMeasurementCreateOrModify />
  },
  {
    path: 'asset-configuration',
    element: <AssetManagementList />
  }
];

export default AssetManagementRoutes;


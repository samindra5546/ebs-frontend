import { lazy } from '@loadable/component';
import React from 'react';

const CategoryList = lazy(
  () => import('./pages/CategoryManagement/CategoryList')
);

const CategoryCreateOrModify = lazy(
  () => import('./components/CategoryCreateOrModify')
);
const SubCategoryCreateOrModify = lazy(
  () => import('./components/SubCategoryCreateOrModify')
);
const SubCategoryList = lazy(
  () => import('./pages/SubCategoryManagement/SubCategoryList')
);
const SupplierList = lazy(() => import('./pages/Supplier/SupplierList'));
const UnitOfMeasurementList = lazy(
  () => import('./pages/UnitOfMeasurement/UnitOfMeasurementList')
);

const SupplierCreateOrModify = lazy(
  () => import('./components/SupplierCreateOrModify')
);
const UnitOfMeasurementCreateOrModify = lazy(
  () => import('./components/UnitOfMeasurementCreateOrModify')
);

const AssetManagementRoutes = [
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
  // {
  //   path: 'asset-configuration',
  //   element: <UnitOfMeasurementList />
  // }
];

export default AssetManagementRoutes;


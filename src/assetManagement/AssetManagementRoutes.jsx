import { lazy } from '@loadable/component';
import React from 'react';

const CategoryList = lazy(
  () => import('./pages/CategoryManagement/CategoryList')
);
const CategoryCreateOrModify = lazy(
  () => import('./components/CategoryCreateOrModify')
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
  }
];

export default AssetManagementRoutes;


import { lazy } from '@loadable/component';
import React from 'react';

const CategoryList = lazy(
  () => import('./pages/CategoryManagement/CategoryList')
);

const AssetManagementRoutes = [
  {
    path: 'asset-category',
    element: <CategoryList />
  }
];

export default AssetManagementRoutes;


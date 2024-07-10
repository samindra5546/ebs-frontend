import { lazy } from '@loadable/component';
import React from 'react';

const CategoryList = lazy(
  () => import('./pages/CategoryManagement/CategoryList')
);

const CategoryCreateOrModify = lazy(
  () => import('./components/CategoryCreateOrModify')
);
const SubCategoryList = lazy(
  () => import('./pages/SubCategoryManagement/SubCategoryList')
);
const SubCategoryCreateOrModify = lazy(
  () => import('./components/SubCategoryCreateOrModify')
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
  }
];

export default AssetManagementRoutes;


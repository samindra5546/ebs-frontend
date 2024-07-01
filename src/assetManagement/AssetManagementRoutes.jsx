import { lazy } from '@loadable/component';
import React from 'react';

const TestPage = lazy(() => import('./pages/TestParentMenu/TestPage'));

const AssetManagementRoutes = [
  {
    path: 'asset-test-page',
    element: <TestPage />
  }
];

export default AssetManagementRoutes;


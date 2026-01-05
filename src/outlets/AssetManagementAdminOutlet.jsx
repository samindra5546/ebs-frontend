import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import assetManagementQueryClient from '../assetManagement/Utils/assetManagementQueryClient';
import { QueryClientProvider } from '@tanstack/react-query';

const AssetManagementAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={assetManagementQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default AssetManagementAdminOutlet;


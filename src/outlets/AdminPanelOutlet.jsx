import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import adminPanelQueryClient from '../adminPanel/helpers/adminPanelQueryClient';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const AdminPanelOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={adminPanelQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default AdminPanelOutlet;

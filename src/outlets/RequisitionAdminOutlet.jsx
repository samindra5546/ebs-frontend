import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import requisitionQueryClient from '../requisition/helpers/requisitionQueryClient';

const RequisitionAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={requisitionQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default RequisitionAdminOutlet;

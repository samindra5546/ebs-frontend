import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import insuranceQueryClient from '../insurance/helpers/insuranceQueryClient';

const InsuranceAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={insuranceQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default InsuranceAdminOutlet;

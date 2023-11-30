import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import ConfigurationProvider from '../flight/context/ConfigurationProvider';
import insuranceQueryClient from '../insurance/helpers/insuranceQueryClient';

const InsuranceAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={insuranceQueryClient}>
        <ConfigurationProvider>
          <Outlet />
        </ConfigurationProvider>
      </QueryClientProvider>
    </Suspense>
  );
};

export default InsuranceAdminOutlet;

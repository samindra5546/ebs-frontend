import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import ApiProvider from '../shared/contexts/ApiClientContext';
import { visaQueryClient } from '../visa/visa-api/visaQueryClient';

const VisaAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <ApiProvider module="visa">
        <QueryClientProvider client={visaQueryClient}>
          <Outlet />
        </QueryClientProvider>
      </ApiProvider>
    </Suspense>
  );
};

export default VisaAdminOutlet;

import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import { QueryClientProvider } from '@tanstack/react-query';
import { visaQueryClient } from '../visa/visa-api/visaQueryClient';
import ModuleContextProvider from '../shared/contexts/ModuleContext';

const VisaAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      {/* 
        This is a mock outlet that shows how other admin projects will
        override default query client of react-query for their respective
        backends.
        */}
      <ModuleContextProvider module="visa">
        <QueryClientProvider client={visaQueryClient}>
          <Outlet />
        </QueryClientProvider>
      </ModuleContextProvider>
    </Suspense>
  );
};

export default VisaAdminOutlet;


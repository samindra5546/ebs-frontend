import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import { QueryClientProvider } from '@tanstack/react-query';
import CRMQueryClient from '../CRM/crmUtilities/APIHelper/CRM_QueryClient';

const CRMOutlet = () => {
  return (
    <QueryClientProvider client={CRMQueryClient}>
      <Suspense fallback={<CustomLoading />}>
        <Outlet />
      </Suspense>
    </QueryClientProvider>
  );
};

export default CRMOutlet;

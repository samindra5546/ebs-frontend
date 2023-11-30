import { QueryClientProvider } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import crmQueryClient from '../crm/utilities/crmQueryClient';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const CRMOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={crmQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default CRMOutlet;

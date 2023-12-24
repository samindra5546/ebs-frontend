import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import codQueryClient from '../cashOnDelivery/helpers/codQueryClient';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const CodAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={codQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default CodAdminOutlet;

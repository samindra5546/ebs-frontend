import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import accountingQueryClient from '../accounting/utils/accountingQueryClient';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const AccountingAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      {/* 
        This is a mock outlet that shows how other admin projects will
        override default query client of react-query for their respective
        backends.
        */}
      <QueryClientProvider client={accountingQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default AccountingAdminOutlet;

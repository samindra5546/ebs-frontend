import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';

import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import accountingQueryClient from '../accounting/utils/accountingQueryClient';

const PurchaseInventoryOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      {/* Currently using accounting base, 
      if it becomes a separate service then need to create 
      its own QueryClient like asset */}
      <QueryClientProvider client={accountingQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default PurchaseInventoryOutlet;


import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import groupFareQueryClient from '../groupFare/helpers/groupFareQueryClient';

const GroupFareAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={groupFareQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default GroupFareAdminOutlet;

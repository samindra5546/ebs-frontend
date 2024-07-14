import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import flightQueryClient from '../flight/helpers/flightQueryClient';

const FlightAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={flightQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default FlightAdminOutlet;

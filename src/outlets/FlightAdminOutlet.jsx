import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import ConfigurationProvider from '../flight/context/ConfigurationProvider';
import flightQueryClient from '../flight/helpers/flightQueryClient';

const FlightAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={flightQueryClient}>
        <ConfigurationProvider>
          <Outlet />
        </ConfigurationProvider>
      </QueryClientProvider>
    </Suspense>
  );
};

export default FlightAdminOutlet;

import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import { hotelQueryClient } from '../hotel/api/hotelQueryClient';
import ModuleContextProvider from '../shared/contexts/ModuleContext';
/**
 * 
 * @Deprecated
 */
const HotelAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      {/* 
        This is a mock outlet that shows how other admin projects will
        override default query client of react-query for their respective
        backends.
        */}
      <ModuleContextProvider module="hotel">
        <QueryClientProvider client={hotelQueryClient}>
          <Outlet />
        </QueryClientProvider>
      </ModuleContextProvider>
    </Suspense>
  );
};

export default HotelAdminOutlet;


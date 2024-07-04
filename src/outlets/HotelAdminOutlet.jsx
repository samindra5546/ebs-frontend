import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import { hotelQueryClient } from '../hotel/api/hotelQueryClient';
/**
 *
 * @Deprecated
 */
const HotelAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={hotelQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default HotelAdminOutlet;

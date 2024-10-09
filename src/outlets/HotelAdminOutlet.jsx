import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import { hotelQueryClient } from '../hotel/api/hotelQueryClient';
import ApiProvider from '../shared/contexts/ApiClientContext';
/**
 *
 * @Deprecated
 */
const HotelAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <ApiProvider module="hotel">
        <QueryClientProvider client={hotelQueryClient}>
          <Outlet />
        </QueryClientProvider>
      </ApiProvider>
    </Suspense>
  );
};

export default HotelAdminOutlet;

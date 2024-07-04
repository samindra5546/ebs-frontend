import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import ApiProvider from '../shared/contexts/ApiClientContext';
import { tourQueryClient } from '../tour/tour-api/tourQueryClient';

const TourAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <ApiProvider module="tour">
        <QueryClientProvider client={tourQueryClient}>
          <Outlet />
        </QueryClientProvider>
      </ApiProvider>
    </Suspense>
  );
};

export default TourAdminOutlet;

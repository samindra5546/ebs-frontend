import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import { QueryClientProvider } from '@tanstack/react-query';
import { tourQueryClient } from '../tour/tour-api/tourQueryClient';

const TourAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      {/* 
        This is a mock outlet that shows how other admin projects will
        override default query client of react-query for their respective
        backends.
        */}
      <QueryClientProvider client={tourQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default TourAdminOutlet;


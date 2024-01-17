import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import ModuleContextProvider from '../shared/contexts/ModuleContext';
import { tourQueryClient } from '../tour/tour-api/tourQueryClient';

const TourAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      {/* 
        This is a mock outlet that shows how other admin projects will
        override default query client of react-query for their respective
        backends.
        */}
      <ModuleContextProvider module="tour">
        <QueryClientProvider client={tourQueryClient}>
          <Outlet />
        </QueryClientProvider>
      </ModuleContextProvider>
    </Suspense>
  );
};

export default TourAdminOutlet;


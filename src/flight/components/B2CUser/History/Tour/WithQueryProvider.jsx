import React from 'react';
import ModuleContextProvider from '../../../../../shared/contexts/ModuleContext';
import { QueryClientProvider } from '@tanstack/react-query';
import { tourQueryClient } from '../../../../../tour/tour-api/tourQueryClient';
import B2CUserHistoryTourBookingListTable from './B2CUserHistoryTourBookingListTable';
import { B2CUserHistoryTour } from './B2CUserHistoryTour';

const WithQueryProvider = ({ currentTabId }) => {
  return (
    <ModuleContextProvider module="tour">
      <QueryClientProvider client={tourQueryClient}>
        <B2CUserHistoryTourBookingListTable currentTabId={currentTabId} />
        <B2CUserHistoryTour />
      </QueryClientProvider>
    </ModuleContextProvider>
  );
};

export default WithQueryProvider;

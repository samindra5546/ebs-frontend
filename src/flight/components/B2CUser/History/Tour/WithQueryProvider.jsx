import React from 'react';
import ModuleContextProvider from '../../../../../shared/contexts/ModuleContext';
import { QueryClientProvider } from '@tanstack/react-query';
import { tourQueryClient } from '../../../../../tour/tour-api/tourQueryClient';
import B2CUserHistoryTourBookingListTable from './B2CUserHistoryTourBookingListTable';

const WithQueryProvider = ({ email }) => {
  return (
    <ModuleContextProvider module="tour">
      <QueryClientProvider client={tourQueryClient}>
        <B2CUserHistoryTourBookingListTable email={email} />
      </QueryClientProvider>
    </ModuleContextProvider>
  );
};

export default WithQueryProvider;

import React from 'react';
import ModuleContextProvider from '../../../../../shared/contexts/ModuleContext';
import { QueryClientProvider } from '@tanstack/react-query';
import { tourQueryClient } from '../../../../../tour/tour-api/tourQueryClient';

import B2CUserHistoryHajjUmrahBookingListTable from './B2CUserHistoryHajjUmrahBookingListTable';
import { B2CUserHistoryTour } from '../Tour/B2CUserHistoryTour';

const WithQueryProviderHajjUmrah = ({ email }) => {
  return (
    <ModuleContextProvider module="tour">
      <QueryClientProvider client={tourQueryClient}>
        <B2CUserHistoryHajjUmrahBookingListTable email={email} />
        <B2CUserHistoryTour />
      </QueryClientProvider>
    </ModuleContextProvider>
  );
};

export default WithQueryProviderHajjUmrah;

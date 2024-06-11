import React from 'react';
import ModuleContextProvider from '../../../../../shared/contexts/ModuleContext';
import { QueryClientProvider } from '@tanstack/react-query';
import B2CUserHistoryVisaBookingListTable from './B2CUserHistoryVisaBookingListTable';
import { B2CUserHistoryVisa } from './B2CUserHistoryVisa';
import { visaQueryClient } from '../../../../../visa/visa-api/visaQueryClient';

const WithQueryProviderVisa = ({ currentTabId }) => {
  return (
    <ModuleContextProvider module="visa">
      <QueryClientProvider client={visaQueryClient}>
        <B2CUserHistoryVisaBookingListTable currentTabId={currentTabId} />
        <B2CUserHistoryVisa />
      </QueryClientProvider>
    </ModuleContextProvider>
  );
};

export default WithQueryProviderVisa;


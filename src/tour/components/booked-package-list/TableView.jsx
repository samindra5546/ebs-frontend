import React from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import { PaymentHistoryTable } from '../package-booking/payment-history-table.component';

export const TableView = ({ bookingNumber }) => {
  const { data: fetchedData, isLoading } = useGetQuery(
    ['package-booking-payment'],
    `/claimGeneration?bookingNumber=${bookingNumber}`,
    {
      enabled: !!bookingNumber
    }
  );

  return (
    <PaymentHistoryTable
      previewMode
      tableData={fetchedData?.claimGenerationListDataResponse}
      isLoading={isLoading}
    />
  );
};


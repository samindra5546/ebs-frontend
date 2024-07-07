import React from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import { PaymentHistoryTable } from '../package-booking/payment-history-table.component';

export const TableView = ({ bookingNumber }) => {
  const { data: fetchedData, isSuccess } = useGetQuery(
    ['package-booking-payment'],
    `/claimGeneration?bookingNumber=${bookingNumber}`,
    {
      enabled: !!bookingNumber
    }
  );

  return (
    isSuccess && (
      <PaymentHistoryTable
        previewMode
        tableData={fetchedData?.claimGenerationListDataResponse}
      />
    )
  );
};


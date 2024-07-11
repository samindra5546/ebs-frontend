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

  return Array.isArray(fetchedData?.claimGenerationListDataResponse) &&
    fetchedData?.claimGenerationListDataResponse?.length > 0 ? (
    <PaymentHistoryTable
      previewMode
      tableData={fetchedData?.claimGenerationListDataResponse}
      isLoading={isLoading}
    />
  ) : (
    <p className="d-flex justify-content-center bg-success text-white">
      No Payment Data Available
    </p>
  );
};

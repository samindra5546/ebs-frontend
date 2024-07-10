import React from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import { VisaBookingPaymentHistoryTable } from './payment-history-table';

export const TableView = ({ bookingId }) => {
  const { data: payments, isLoading } = useGetQuery(
    ['payment-claim'],
    `/visaClaimGeneration?bookingId=${bookingId}`,
    {
      enabled: !!bookingId
    }
  );

  return (
    <VisaBookingPaymentHistoryTable
      paymentData={payments}
      previewMode
      isLoading={isLoading}
    />
  );
};


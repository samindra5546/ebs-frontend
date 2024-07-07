import React from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import { VisaBookingPaymentHistoryTable } from './payment-history-table';

export const TableView = ({ bookingId }) => {
  const { data: payments, isSuccess } = useGetQuery(
    ['payment-claim'],
    `/visaClaimGeneration?bookingId=${bookingId}`,
    {
      enabled: !!bookingId
    }
  );

  return (
    isSuccess && (
      <VisaBookingPaymentHistoryTable paymentData={payments} previewMode />
    )
  );
};


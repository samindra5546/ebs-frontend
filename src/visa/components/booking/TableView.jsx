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

  return Array.isArray(payments?.claimGenerationListDataResponse) &&
    payments?.claimGenerationListDataResponse?.length > 0 ? (
    <VisaBookingPaymentHistoryTable
      paymentData={payments}
      previewMode
      isLoading={isLoading}
    />
  ) : (
    <p className="d-flex justify-content-center bg-success text-white">
      No Payment Data Available
    </p>
  );
};

import React, { useState } from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import { VisaBookingPaymentHistoryTable } from './payment-history-table';
import VisaBookingInvoiceModal from '../booking-details/VisaBookingDetailsInvoiceContainer';

export const TableView = ({ bookingId }) => {
  const [rowId, setRowId] = useState(null);

  const { data: payments, isLoading } = useGetQuery(
    ['payment-claim'],
    `/visaClaimGeneration?bookingId=${bookingId}`,
    {
      enabled: !!bookingId
    }
  );

  return (
    <>
      {Array.isArray(payments?.claimGenerationListDataResponse) &&
      payments?.claimGenerationListDataResponse?.length > 0 ? (
        <VisaBookingPaymentHistoryTable
          paymentData={payments}
          setRowID={setRowId}
          isLoading={isLoading}
          tableViewMode = {true}
          // setClaimData={setClaimData}
        />
      ) : (
        <p className="d-flex justify-content-center bg-success text-white">
          No Payment Data Available
        </p>
      )}

      {rowId ? (
        <VisaBookingInvoiceModal
          rowId={rowId}
          notificationArea="VISA_BOOKING_PAYMENT"
          bookingId={bookingId}
          setShow={setRowId}
          show={rowId}
        />
      ) : null}
    </>
  );
};

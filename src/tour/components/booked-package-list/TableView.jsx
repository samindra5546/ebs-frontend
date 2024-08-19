import React, { useState } from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import { PaymentHistoryTable } from '../package-booking/payment-history-table.component';
import BookingInvoiceModal from '../BookingDetails/BookingDetailsInvoiceContainer';

export const TableView = ({ bookingNumber }) => {
  const [rowId, setRowID] = useState(false);

  const { data: fetchedData, isLoading } = useGetQuery(
    ['package-booking-payment'],
    `/claimGeneration?bookingNumber=${bookingNumber}`,
    {
      enabled: !!bookingNumber
    }
  );

  return (
    <>
      {rowId ? (
        <BookingInvoiceModal
          rowId={rowId}
          notificationArea="TOUR_BOOKING_PAYMENT"
          bookingId={fetchedData?.claimGenerationBookingResponse?.id}
          setShow={setRowID}
          show={rowId}
        />
      ) : null}
      {Array.isArray(fetchedData?.claimGenerationListDataResponse) &&
      fetchedData?.claimGenerationListDataResponse?.length > 0 ? (
        <PaymentHistoryTable
          tableData={fetchedData?.claimGenerationListDataResponse}
          setRowID={setRowID}
        />
      ) : (
        <p className="d-flex justify-content-center bg-success text-white">
          No Payment Data Available
        </p>
      )}
    </>
  );
};

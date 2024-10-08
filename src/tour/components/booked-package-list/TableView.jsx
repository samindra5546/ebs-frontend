import React, { useState } from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import MailInvoiceContainer from '../../../shared/components/MailInvoiceContainer';
import { PaymentHistoryTable } from '../package-booking/payment-history-table.component';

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

      {!!rowId && (
        <MailInvoiceContainer
          claimId={rowId}
          bookingId={fetchedData?.claimGenerationBookingResponse?.id}
          notificationArea="TOUR_BOOKING_PAYMENT"
          module="tour"
          show={rowId}
          setShow={setRowID}
        />
      )}
    </>
  );
};

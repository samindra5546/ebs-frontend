import React, { Fragment, useEffect, useState } from 'react';
import { AppTourReadonlyInput } from '../common/app-tour-readonly-input.component';
// import { BookingPaymentInvoiceContainer } from './booking-payment-invoice-container.component';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import BookingInvoiceModal from '../BookingDetails/BookingDetailsInvoiceContainer';
import { ClaimTable } from './claim-table.component';
import { PaymentHistoryTable } from './payment-history-table.component';

export const BookingPayment = ({ bookingInfo, selectedPackage }) => {
  const [rowId, setRowID] = useState(false);
  const [claimAmount, setClaimAmount] = useState(null);

  useEffect(() => {
    setClaimAmount(null);
  }, [bookingInfo?.businessId]);

  const {
    data: fetchedData,
    isLoading: clientPaymentFetchLoading,
    refetch
  } = useGetQuery(
    ['package-booking-payment', bookingInfo?.businessId],
    `/claimGeneration?bookingNumber=${bookingInfo?.businessId}`
  );

  const { mutate: claimPaymentPostMutate, isLoading: claimPaymentPostLoading } =
    usePostMutation(`/claimGeneration`, {
      onSuccess: () => {
        refetch();
        setClaimAmount('');
      }
    });

  const handleSubmit = () => {
    const payload = {
      bookingNumber: bookingInfo?.businessId,
      claimDate: new Date().toISOString(),
      claimAmount: parseFloat(claimAmount)
    };
    if (
      payload.claimAmount <=
        fetchedData?.claimGenerationBookingResponse?.totalDue &&
      payload.claimAmount > 0
    ) {
      claimPaymentPostMutate(payload);
    }
  };

  return (
    <Fragment>
      <div className="card">
        <AppCardHeader title="Payment Claim" />

        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-xl-6">
                <AppTourReadonlyInput
                  data={bookingInfo?.businessId}
                  label="Booking ID"
                  isRequired
                  dimmed
                />
              </div>
              <div className="col-xl-6">
                <AppTourReadonlyInput
                  data={selectedPackage?.name}
                  label="Package Name"
                  isRequired
                  dimmed
                />
              </div>
            </div>
            <ClaimTable
              tableData={[fetchedData?.claimGenerationBookingResponse]}
              claimAmount={claimAmount}
              setClaimAmount={setClaimAmount}
              clientPaymentFetchLoading={clientPaymentFetchLoading}
            />
            <button
              onClick={handleSubmit}
              className="btn btn-primary d-block"
              style={{ marginLeft: 'auto' }}
              disabled={claimPaymentPostLoading || !claimAmount}>
              {claimPaymentPostLoading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>
      <PaymentHistoryTable
        tableData={fetchedData?.claimGenerationListDataResponse}
        setRowID={setRowID}
      />
      {rowId ? (
        <BookingInvoiceModal
          rowId={rowId}
          notificationArea="TOUR_BOOKING_PAYMENT"
          bookingId={bookingInfo?.id}
          setShow={setRowID}
          show={rowId}
        />
      ) : null}
    </Fragment>
  );
};


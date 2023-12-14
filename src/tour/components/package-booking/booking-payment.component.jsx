import React, { Fragment, useEffect, useState } from 'react';
import { AppTourReadonlyInput } from '../common/app-tour-readonly-input.component';
// import { BookingPaymentInvoiceContainer } from './booking-payment-invoice-container.component';
import { ClaimTable } from './claim-table.component';
import { PaymentHistoryTable } from './payment-history-table.component';
import { useTourPost, useTourQuery } from '../../tour-api/tourQueryClient';
import BookingInvoiceModal from '../BookingDetails/BookingDetailsInvoiceContainer';

export const BookingPayment = ({ bookingInfo, selectedPackage }) => {
  const [claimAmount, setClaimAmount] = useState(null);
  useEffect(() => {
    setClaimAmount(null);
  }, [bookingInfo?.businessId]);

  const {
    data: fetchedData,
    isLoading: clientPaymentFetchLoading,
    refetch
  } = useTourQuery(
    ['package-booking-payment', bookingInfo?.businessId],
    `/claimGeneration?bookingNumber=${bookingInfo?.businessId}`
  );

  const { mutate: claimPaymentPostMutate, isLoading: claimPaymentPostLoading } =
    useTourPost(`/claimGeneration`, {
      onSuccess: () => {
        refetch();
        setClaimAmount('');
      }
    });

  const [rowId, setRowID] = useState(false);

  return (
    <Fragment>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Payment Claim</h4>
        </div>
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
              onClick={() => {
                const payload = {
                  bookingNumber: bookingInfo?.businessId,
                  claimDate: new Date().toISOString(),
                  claimAmount: parseFloat(claimAmount)
                };
                if (
                  payload.claimAmount <=
                  fetchedData?.claimGenerationBookingResponse?.totalDue
                ) {
                  claimPaymentPostMutate(payload);
                }
              }}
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

import React, { Fragment, useEffect, useState } from 'react';
import { AppTourReadonlyInput } from '../common/app-tour-readonly-input.component';
import { ClaimTable } from './claim-table.component';
import { useTourPost, useTourQuery } from '$tour/tour-api/tourQueryClient';
import { PaymentHistoryTable } from './payment-history-table.component';


export const BookingPayment = ({bookingInfo, selectedPackage}) => {

  const [claimAmount, setClaimAmount] = useState(null);
  useEffect(() => {
    setClaimAmount(null)
  }, [bookingInfo?.businessId]);

  // const { data, refetch } = useTourQuery(
  //   ['package-booking-payment', bookingInfo?.id],
  //   `/claimGeneration?bookingNumber=${bookingInfo?.id}`
  //   );

  const { mutate: claimPaymentPostMutate, isLoading: claimPaymentPostLoading } = useTourPost(
    `/claimGeneration`,
    {
      onSuccess: () => {
      }
    }
  );

  const data = {
    claimGenerationListDataResponse: [
      {
        id: 1,
        bookingNumber: "string",
        claimDate: "2023-11-15T10:36:11.794Z",
        claimAmount: 0
      }
    ],
    claimGenerationBookingResponse: {
      id: 1,
      bookingNumber: "string",
      packageName: "string",
      totalServiceAmount: 0,
      totalPaid: 0,
      totalDue: 0
    }
  }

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
            <ClaimTable tableData={[data?.claimGenerationBookingResponse]} claimAmount={claimAmount} setClaimAmount={setClaimAmount} />
            <button
              onClick={() => {
                const payload = {
                  bookingNumber: bookingInfo?.businessId,
                  claimDate: (new Date()).toISOString(),
                  claimAmount: parseFloat(claimAmount)
                }
                console.log("📢[booking-payment.component.jsx:74]: payload: ", payload);
                // claimPaymentPostMutate();
              }}
              className="btn btn-primary d-block"
              style={{ marginLeft: "auto" }}
              disabled={claimPaymentPostLoading}>
                {claimPaymentPostLoading
                ? 'Saving...'
                : 'Save'}
            </button>
          </div>
        </div>
      </div>
      <PaymentHistoryTable tableData={data?.claimGenerationListDataResponse} />
    </Fragment>
  );
};

import React, { useState } from 'react';
import { AppTourReadonlyInput } from '../common/app-tour-readonly-input.component';
import { useForm } from 'react-hook-form';

export const BookingPayment = ({bookingId, selectedPackage}) => {
  const [claimAmount, setClaimAmount] = useState(null);

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Payment Claim</h4>
      </div>
      <div className="card-body">
        <div className="form-validation">
          <div className="row">
            <div className="col-xl-6">
              <AppTourReadonlyInput
                data={bookingId}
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
        </div>
      </div>
    </div>
  );
};

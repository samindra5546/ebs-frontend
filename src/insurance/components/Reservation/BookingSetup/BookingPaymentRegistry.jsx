import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useSearchParams } from 'react-router-dom';

const BookingPaymentRegistry = () => {
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get('requestId');

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery(
    [
      `/api/InsuranceBooking/GetInsuranceBookingInfo?InsuranceBookingId=${requestId}`
    ],
    {
      // onSuccess: ({ data }) => setFormValues(data),
      cacheTime: 0
    }
  );

  console.log(bookingInfo);

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Insurance Payment Claim</h4>
        </div>
        <div className="card-body"></div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Insurance Payment History List</h4>
        </div>
        <div className="card-body"></div>
      </div>
    </div>
  );
};

export default BookingPaymentRegistry;

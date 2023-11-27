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
  return (
    <div className="card">
      <div className="card-body"></div>
    </div>
  );
};

export default BookingPaymentRegistry;

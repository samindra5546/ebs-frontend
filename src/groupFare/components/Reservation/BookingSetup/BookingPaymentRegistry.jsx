import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useParams } from 'react-router-dom';
import PaymentClaimForm from './Payment/PaymentClaimForm';
import PaymentHistoryList from './Payment/PaymentHistoryList';

const BookingPaymentRegistry = () => {
  const { bookingId } = useParams();

  const {
    data: { data: bookingInfo } = {},
    // isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery([`/api/Booking/GetBookingInfo?BookingId=${bookingId}`], {
    cacheTime: 0
  });

  return (
    <div>
      <PaymentClaimForm
        bookingInfo={bookingInfo}
        bookingInfoRefetch={bookingInfoRefetch}
      />

      <PaymentHistoryList />
    </div>
  );
};

export default BookingPaymentRegistry;

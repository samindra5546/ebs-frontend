import React from 'react';
import PaymentClaimForm from './Payment/PaymentClaimForm';
import PaymentHistoryList from './Payment/PaymentHistoryList';
import { useQuery } from '@tanstack/react-query';

const BookingPaymentRegistry = ({
  bookingInfo = {},
  bookingInfoLoading = false,
  bookingInfoRefetch = () => {}
}) => {

    const {
      data: { data: paymentHistory } = [],
      isLoading: paymentHistoryLoading,
      refetch: paymentHistoryRefetch
    } = useQuery(
      [`/api/Booking/GetPaymentHistoryList?BookingId=${bookingInfo?.id}`],
      {
        cacheTime: 0,
        enabled: Boolean(bookingInfo?.id)
      }
    );
  return (
    <div>
      <PaymentClaimForm
        bookingInfo={bookingInfo}
        bookingInfoLoading={bookingInfoLoading}
        bookingInfoRefetch={bookingInfoRefetch}
        paymentHistoryRefetch={paymentHistoryRefetch}
      />

      <PaymentHistoryList
        paymentHistory={paymentHistory}
        paymentHistoryLoading={paymentHistoryLoading}
      />
    </div>
  );
};

export default BookingPaymentRegistry;





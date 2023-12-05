import React from 'react';
import PaymentClaimForm from './Payment/PaymentClaimForm';
import PaymentHistoryList from './Payment/PaymentHistoryList';

const BookingPaymentRegistry = ({
  bookingInfo = {},
  bookingInfoLoading = false,
  bookingInfoRefetch = () => {}
}) => {
  return (
    <div>
      <PaymentClaimForm />

      <PaymentHistoryList />
    </div>
  );
};

export default BookingPaymentRegistry;

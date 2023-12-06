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
      <PaymentClaimForm
        bookingInfo={bookingInfo}
        bookingInfoLoading={bookingInfoLoading}
        bookingInfoRefetch={bookingInfoRefetch}
      />

      <PaymentHistoryList bookingInfo={bookingInfo} />
    </div>
  );
};

export default BookingPaymentRegistry;


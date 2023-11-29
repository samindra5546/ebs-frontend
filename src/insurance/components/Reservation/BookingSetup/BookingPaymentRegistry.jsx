import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useParams } from 'react-router-dom';

const BookingPaymentRegistry = () => {
  const { bookingId } = useParams();

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery([`/api/Booking/GetBookingInfo?BookingId=${bookingId}`], {
    cacheTime: 0
  });

  console.log(bookingInfo, bookingInfoLoading, bookingInfoRefetch);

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


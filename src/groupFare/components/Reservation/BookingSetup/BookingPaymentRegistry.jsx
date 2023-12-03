import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useParams } from 'react-router-dom';
import TableEmptyMessage from '../../../../flight/components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import { Table } from 'react-bootstrap';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import PaymentClaimForm from './Payment/PaymentClaimForm';
import PaymentHistoryList from './Payment/PaymentHistoryList';

const BookingPaymentRegistry = () => {
  const { bookingId } = useParams();
  const { page, size } = useUrlPagination();

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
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



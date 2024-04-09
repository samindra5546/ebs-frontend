import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import BookingInfoTable from '../../../components/RefundPayment/ManualRefund/BookingInfoTable';
import BookingSearchForm from '../../../components/RefundPayment/ManualRefund/BookingSearchForm';
import ManualRefundSubmission from '../../../components/RefundPayment/ManualRefund/ManualRefundSubmission';
import PageTitle from '../../../components/SharedLayouts/PageTitle';

const ManualRefund = () => {
  const [searchQueryText, setSearchQueryText] = useState('');

  const {
    data: { data: bookingData = {} } = {},
    isLoading: isBookingDataLoading
    // refetch: refetchBookingData
  } = useQuery(
    [`/api/ManualRefund/GetBookingInfoForRefund?${searchQueryText}`],
    {
      enabled: !!searchQueryText
    }
  );

  return (
    <>
      <PageTitle activeMenu="Manual Refund" motherMenu="Refund" />

      <div className="card">
        <div className="card-header d-block pb-0">
          <h4 className="card-title">Manual Refund</h4>
          <BookingSearchForm
            setSearchQueryText={setSearchQueryText}
            disableActions={searchQueryText && isBookingDataLoading}
          />
        </div>
        <div className="card-body">
          <BookingInfoTable bookingData={bookingData} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Manual Refund Details</h4>
        </div>
        <div className="card-body">
          <ManualRefundSubmission bookingData={bookingData} />
        </div>
      </div>
    </>
  );
};

export default ManualRefund;

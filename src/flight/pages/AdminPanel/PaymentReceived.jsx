import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import PaymentReceivedDetails from '../../../adminPanel/components/AdminPanel/PaymentReceived/PaymentReceivedDetails';
import PaymentReceivedHeader from '../../../adminPanel/components/AdminPanel/PaymentReceived/PaymentReceivedHeader';
import CustomLoading from '../../components/SharedLayouts/CustomLoading';
import PageTitle from '../../components/SharedLayouts/PageTitle';

const PaymentReceived = () => {
  const [serviceId, setServiceId] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [query, setQuery] = useState('');

  //.........getting payment Received Info Data.........//
  const {
    data: { data: paymentReceivedInfoData = {} } = {},
    isFetching: isLoading,
    refetch: paymentReceivedInfoRefetch
  } = useQuery([`/api/PaymentReceive/GetBookingInfo?${query}`, query], {
    enabled: !!query,
    onError: (error) => {
      setQuery('');
      setServiceId('');
      setBookingId('');
      toast.error(error.response.data.message);
    }
  });

  return (
    <>
      <PageTitle activeMenu="Payment Received" motherMenu="Payment" />

      <div className="card">
        <div className="card-header flex-wrap gap-2 justify-content-between">
          <h4 className="card-title">Payment Received</h4>
        </div>
        <div className="card-body py-3">
          <PaymentReceivedHeader
            setServiceId={setServiceId}
            setBookingId={setBookingId}
            setQuery={setQuery}
            customerInfoData={paymentReceivedInfoData}
            customerInfoLoading={isLoading}
          />
        </div>
      </div>
      {isLoading ? (
        <CustomLoading fullscreen={false} />
      ) : (
        Object.keys(paymentReceivedInfoData).length > 0 &&
        query.length > 0 &&
        bookingId.length > 0 &&
        serviceId.length > 0 &&
        paymentReceivedInfoData?.totalDueAmount > 0 && (
          <PaymentReceivedDetails
            serviceId={serviceId}
            bookingOrRequestID={bookingId}
            minPaymentDate={paymentReceivedInfoData?.bookingDate?.slice(0, 19)}
            setServiceId={setServiceId}
            setBookingId={setBookingId}
            setQuery={setQuery}
            refetch={paymentReceivedInfoRefetch}
          />
        )
      )}
    </>
  );
};

export default PaymentReceived;

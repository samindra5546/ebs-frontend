import React from 'react';
import PaymentReceivedSearch from './PaymentReceivedSearch';
import PaymentReceivedInforTable from './PaymentReceivedInforTable';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const PaymentReceivedHeader = ({
  setServiceId,
  setBookingId,
  setQuery,
  customerInfoData,
  customerInfoLoading
}) => {
  //.........getting payment Received service Data.........//
  const { data: { data: serviceData = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForService'
  ]);

  const schema = yup.object().shape({
    ServiceId: yup.string().required('This is required'),
    BookingOrRequestID: yup.string().required('This is required')
  });

  // Hook Form Initalize
  const { control, handleSubmit, reset } = useForm({
    mode: 'all',
    resolver: yupResolver(schema)
  });

  const onSubmit = (data) => {
    setServiceId(data.ServiceId ?? '');
    setBookingId(data.BookingOrRequestID ?? '');
    // set query for search data
    const searchQuery = Object.entries(data)
      ?.map(([key, value]) => `${key}=${value}`)
      .join('&');
    setQuery(searchQuery);
  };

  return (
    <div className="row">
      <div className="col-xl-12">
        <PaymentReceivedSearch
          data={serviceData}
          control={control}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          reset={reset}
          dataLoading={customerInfoLoading}
          setServiceId={setServiceId}
          setBookingId={setBookingId}
          setQuery={setQuery}
        />
      </div>
      <div className="col-xl-12">
        <PaymentReceivedInforTable
          data={customerInfoData}
          dataLoading={customerInfoLoading}
        />
      </div>
    </div>
  );
};

export default PaymentReceivedHeader;

import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import BookingInfoUpdateForm from '../../components/Reservation/BookingSetup/BookingInfoUpdateForm';
import BookingPaymentRegistry from '../../components/Reservation/BookingSetup/BookingPaymentRegistry';
import BookingRequestSearch from '../../components/Reservation/BookingSetup/BookingRequestSearch';

const InsuranceBookingSetup = () => {
  const { bookingId } = useParams();
  const [bookingIdQuery, setBookingIdQuery] = useState(bookingId);

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery([`/api/Booking/GetBookingInfo?BookingId=${bookingIdQuery}`], {
    refetchOnReconnect: false,
    refetchOnWindowFocus: false
  });

  return (
    <div>
      <PageTitle
        isBack
        activeMenu={'Travel Insurance Booking Setup'}
        motherMenu={'Inquiry & Bookings'}
      />
      <BookingRequestSearch
        bookingInfo={bookingInfo}
        bookingInfoLoading={bookingInfoLoading}
        bookingInfoRefetch={bookingInfoRefetch}
        setBookingIdQuery={setBookingIdQuery}
      />

      <Tabs
        defaultActiveKey={0}
        id="uncontrolled-tab-example"
        className="custom-tab border-0 ps-2">
        <Tab title={'Booking'} eventKey={0}>
          <BookingInfoUpdateForm
            bookingInfo={bookingInfo}
            bookingInfoLoading={bookingInfoLoading}
            bookingInfoRefetch={bookingInfoRefetch}
          />
        </Tab>
        <Tab title={'Payment Registry & History'} eventKey={1}>
          <BookingPaymentRegistry
            bookingInfo={bookingInfo}
            bookingInfoLoading={bookingInfoLoading}
            bookingInfoRefetch={bookingInfoRefetch}
          />
        </Tab>
      </Tabs>
    </div>
  );
};

export default InsuranceBookingSetup;

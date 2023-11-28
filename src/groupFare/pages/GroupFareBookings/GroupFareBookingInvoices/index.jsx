import React from 'react';
import { useParams } from 'react-router-dom';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import GroupFareBookingInquiryList from '../../../components/Reservation/Bookings/BookingInvoices/GroupFareBookingInquiryList';
import GroupFareBookingInvoiceList from '../../../components/Reservation/Bookings/BookingInvoices/GroupFareBookingInvoiceList';

const GroupFareBookingInvoices = () => {
  const { bookingId } = useParams();
  console.log(bookingId);

  return (
    <div>
      <PageTitle
        isBack
        subMenus={['Invoices & Inquiries']}
        activeMenu="Booking List"
        motherMenu="Inquiry & Bookings"
      />

      <GroupFareBookingInvoiceList />

      <GroupFareBookingInquiryList />
    </div>
  );
};

export default GroupFareBookingInvoices;

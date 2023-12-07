import React from 'react';
import { useParams } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import GreetingsBookingInquiryList from '../../components/Reservation/Bookings/GreetingsBookingInquiryList';
import GreetingsBookingInvoiceList from '../../components/Reservation/Bookings/GreetingsBookingInvoiceList';

const GreetingsBookingInvoices = () => {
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

      <GreetingsBookingInvoiceList />

      <GreetingsBookingInquiryList />
    </div>
  );
};

export default GreetingsBookingInvoices;

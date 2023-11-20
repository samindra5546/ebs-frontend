import React from "react";
import { useParams } from "react-router-dom";
import PageTitle from "../../../../flight/components/SharedLayouts/PageTitle";
import InsuranceBookingInquiryList from "../../../components/Reservation/Bookings/BookingInvoices/InsuranceBookingInquiryList";
import InsuranceBookingInvoiceList from "../../../components/Reservation/Bookings/BookingInvoices/InsuranceBookingInvoiceList";

const InsuranceBookingInvoices = () => {
  const { bookingId } = useParams();
  console.log(bookingId);

  return (
    <div>
      <PageTitle
        isBack
        subMenus={["Invoices & Inquiries"]}
        activeMenu="Booking List"
        motherMenu="Inquiry & Bookings"
      />

      <InsuranceBookingInvoiceList />

      <InsuranceBookingInquiryList />
    </div>
  );
};

export default InsuranceBookingInvoices;

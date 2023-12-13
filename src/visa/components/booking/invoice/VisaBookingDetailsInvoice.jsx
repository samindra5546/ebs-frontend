import React, { forwardRef } from 'react';
import BookingDetailsHeader from './VisaBookingDetailsHeader';
import BookingDetailsInfo from './VisaBookingDetailsInfo';
import CustomerDetailsCard from './CustomerDetailsCard';
import DotterHeader from './DotterHeader';
import ListView from './ListView';
import PaymentDetailsCard from './PaymentDetailsCard';

const VisaBookingDetailsInvoice = ({ data }, ref) => {
  console.log('VisaBookingDetailsInvoice', data);
  return (
    <div
      className="bg-white  container booking-invoice-container pt-4 mb-5"
      ref={ref}>
      <BookingDetailsHeader data={data} />
      <BookingDetailsInfo data={data} />
      <div className="customer-details">
        <DotterHeader headerText="Customer Details" />
        <CustomerDetailsCard data={data} />
        <DotterHeader headerText="Payment Details" />
        <PaymentDetailsCard props={data} />
      </div>
      <ListView
        htmlContent={data?.body?.termsAndCondition}
        title={'Terms & Conditions'}
      />
    </div>
  );
};

export default forwardRef(VisaBookingDetailsInvoice);


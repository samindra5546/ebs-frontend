import React, { forwardRef } from 'react';
import BookingDetailsHeader from './BookingDetailsHeader';
import BookingDetailsInfo from './BookingDetailsInfo';
import CustomerDetails from './CustomerDetails';
import { Notice } from './Notice';
import { OrderHistory } from './OrderHistory';
import { PaymentHistory } from './PaymentHistory';
import TravelersInfo from './TravelersInfo';

const BookingDetailsInvoiceCopy = ({ data }, ref) => {
  return (
    <div
      className="bg-white  container booking-invoice-container pt-4 mb-5"
      ref={ref}>
      <BookingDetailsHeader data={data} />
      <BookingDetailsInfo data={data} />
      <div className="customer-details">
        {/* <DotterHeader headerText="Customer Details" /> */}
        {/* <p
          className="mb-0 mx-5 fs-4 text-primary"
          style={{ fontWeight: '500' }}>
          Customer Details
        </p> */}
        <CustomerDetails data={data} />
        <TravelersInfo data={data} />
        <PaymentHistory data={data} />
        <Notice />
        <OrderHistory />
        {/* <DotterHeader headerText="Payment Details" /> */}
        {/* <PaymentDetailsCard props={data} /> */}
      </div>

      {/* <ListView
        htmlContent={data?.data?.tourDescription}
        title={'Tour Description'}
      />
      <ListView htmlContent={data?.data?.policies} title={'Policies'} /> */}
    </div>
  );
};

export default forwardRef(BookingDetailsInvoiceCopy);


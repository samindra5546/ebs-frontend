import React, { forwardRef } from 'react';
import BookingDetailsHeader from '../../../../tour/components/BookingDetails/BookingDetailsComponents/BookingDetailsHeader';
import BookingDetailsInfo from '../../../../tour/components/BookingDetails/BookingDetailsComponents/BookingDetailsInfo';
import { VisaCustomerDetails } from './VisaCustomerDetails';
const VisaBookingDetailsInvoice = ({ data }, ref) => {
  return (
    <div
      className="bg-white container booking-invoice-container pt-4 mb-5 invoice-font-normal"
      ref={ref}>
      <BookingDetailsHeader data={data?.header} />
      <BookingDetailsInfo
        title="Visa Assistance"
        data={{
          bookingId: data?.body?.requestId,
          bookingDate: data?.body?.bookingDate
        }}
      />
      <div className="customer-details invoice-spacing-between-children">
        <VisaCustomerDetails data={data?.body} />
        {/* <OrderDetails
          data={{
            ...data?.orderSummary,
            paymentHistoryList: data?.paymentHistoryList,
            refundSummary: data?.refundSummary,
            tourDetails: data?.tourDetails
          }}
        />
        <Notice data={data?.tourDetails} /> */}
      </div>
    </div>
  );
};

export default forwardRef(VisaBookingDetailsInvoice);


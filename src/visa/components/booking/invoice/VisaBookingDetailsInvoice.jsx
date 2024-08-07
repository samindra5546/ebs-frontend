import React, { forwardRef } from 'react';
import BookingDetailsHeader from '../../../../tour/components/BookingDetails/BookingDetailsComponents/BookingDetailsHeader';
import BookingDetailsInfo from '../../../../tour/components/BookingDetails/BookingDetailsComponents/BookingDetailsInfo';
import { VisaCustomerDetails } from './VisaCustomerDetails';
import { VisaNotice } from './VisaNotice';
import { VisaOrderDetails } from './VisaOrderDetails';
import { VisaTermsAndConditions } from './VisaTermsAndConditions';
const VisaBookingDetailsInvoice = ({ data }, ref) => {
  return (
    <div
      className="bg-white container booking-invoice-container pt-4 mb-5 invoice-font-normal text-break"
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
        <VisaOrderDetails data={data} />
        <VisaTermsAndConditions htmlContent={data?.body?.termsAndCondition} />
        <VisaNotice data={data} />
      </div>
    </div>
  );
};

export default forwardRef(VisaBookingDetailsInvoice);


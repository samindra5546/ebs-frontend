import React, { forwardRef } from 'react';
import BookingDetailsHeader from './BookingDetailsHeader';
import BookingDetailsInfo from './BookingDetailsInfo';
import CustomerDetails from './CustomerDetails';
import { DetailsSection } from './DetailsSection';
import { Notice } from './Notice';
import { OrderDetails } from './OrderDetails';
import { PaymentHistory } from './PaymentHistory';
import { TourDetails } from './TourDetails';
import TravelersInfo from './TravelersInfo';

const BookingDetailsInvoiceCopy = ({ data }, ref) => {
  return (
    <div
      className="bg-white container booking-invoice-container pt-4 mb-5 invoice-font-normal text-break"
      ref={ref}>
      <BookingDetailsHeader data={data?.header} />
      <BookingDetailsInfo title="Holiday" data={data?.tourDetails} />
      <div className="customer-details invoice-spacing-between-children">
        <CustomerDetails data={data?.customerDetails} />
        <TourDetails
          data={{
            ...data?.tourDetails,
            packageName: data?.orderSummary?.packageName
          }}
        />
        <TravelersInfo data={data?.travellerDetailsList} />
        <OrderDetails
          data={{
            ...data?.orderSummary,
            paymentHistoryList: data?.paymentHistoryList,
            refundSummary: data?.refundSummary,
            tourDetails: data?.tourDetails
          }}
        />
        {data?.paymentHistoryList && (
          <PaymentHistory
            data={
              data?.refundSummary
                ? [
                    ...data.paymentHistoryList,
                    {
                      ...data?.refundSummary,
                      paymentDate: data.refundSummary?.refundDate
                    }
                  ]
                : data.paymentHistoryList
            }
          />
        )}
        {data?.policies?.refundPolicy && (
          <DetailsSection
            title="Refund Policy"
            data={data?.policies?.refundPolicy}
          />
        )}

        {data?.policies?.childPolicy && (
          <DetailsSection
            title="Child Policy"
            data={data?.policies?.childPolicy}
          />
        )}
        {data?.policies?.otherPolicy && (
          <DetailsSection
            title="Other Policy"
            data={data?.policies?.otherPolicy}
          />
        )}

        <Notice data={data} />
      </div>
    </div>
  );
};

export default forwardRef(BookingDetailsInvoiceCopy);


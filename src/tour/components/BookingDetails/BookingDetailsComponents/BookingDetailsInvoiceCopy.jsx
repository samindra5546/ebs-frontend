import React, { forwardRef } from 'react';
import BookingDetailsHeader from './BookingDetailsHeader';
import BookingDetailsInfo from './BookingDetailsInfo';
import CustomerDetails from './CustomerDetails';
import { DetailsSection } from './DetailsSection';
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
        <DetailsSection
          title="Important Notice For Travellers"
          paragraphBlocks={[
            {
              header: 'E-Ticket Notice:',
              body: 'Carriage and other services provided by the carrier are subject to conditions of carriage which are here by incorporated by reference. These conditions may be obtained from the issuing carrier.'
            },
            {
              header: 'Passport/Visa/Health:',
              body: 'Please ensure that you have all the required travel documents for your entire journey - i.e. valid passport & necessary Visas - and that you have had the recommended vaccinations/immunizations for your destination(s).'
            }
          ]}
        />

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


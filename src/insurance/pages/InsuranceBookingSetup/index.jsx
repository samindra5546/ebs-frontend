import React from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import BookingInfoUpdateForm from '../../components/Reservation/BookingSetup/BookingInfoUpdateForm';
import BookingPaymentRegistry from '../../components/Reservation/BookingSetup/BookingPaymentRegistry';

const InsuranceBookingSetup = () => {
  return (
    <div>
      <PageTitle
        isBack
        activeMenu={'Travel Insurance Booking Setup'}
        motherMenu={'Inquiry & Bookings'}
      />

      <Tabs
        defaultActiveKey={0}
        id="uncontrolled-tab-example"
        className="custom-tab border-0 ps-2">
        <Tab title={'Booking'} eventKey={0}>
          <BookingInfoUpdateForm />
        </Tab>
        <Tab title={'Payment Registry & History'} eventKey={1}>
          <BookingPaymentRegistry />
        </Tab>
        {/* <Tab title={'Payment Registry & History'} eventKey={3}>
          <div
            className="card"
            style={{
              maxWidth: '1000px'
            }}>
            <InsuranceBookingInvoicePreview />
          </div>
        </Tab> */}
      </Tabs>
    </div>
  );
};

export default InsuranceBookingSetup;

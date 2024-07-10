import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { BookingFormBody } from './booking-form-body.component';
import { BookingFormHead } from './booking-form-head.component';
import { BookingPayment } from './booking-payment.component';
import PageTitle from '../../../shared/components/Pagetitle';

export const PackageBookingSetup = () => {
  const { state, key } = useLocation();
  const inquiryId = state?.inquiryId;
  const bookingId = state?.bookingId;

  return <BookingForm key={key} inquiryId={inquiryId} bookingId={bookingId} />;
};

const BookingForm = ({ inquiryId, bookingId }) => {
  // const [activeTab, setActiveTab] = useState('setup');
  const [fetchedFormData, setFetchedFormData] = useState();

  const [selectedBooking, setSelectedBooking] = useState();
  const [selectedPackage, setSelectedPackage] = useState(); // value from api response, or from booking form input

  // useEffect(() => {
  //   if (!bookingId && !selectedPackage?.id) {
  //     setActiveTab('setup');
  //   }
  // }, [bookingId, selectedPackage?.id]);

  return (
    <div>
      <PageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

      <BookingFormHead
        inquiryId={inquiryId}
        bookingId={bookingId}
        setSelectedPackage={setSelectedPackage}
        setFetchedFormData={setFetchedFormData}
        setSelectedBooking={setSelectedBooking}
      />

      <Tabs defaultActiveKey="setup" className="custom-tab border-0 ps-2">
        <Tab title="Booking" eventKey="setup">
          <BookingFormBody
            inquiryId={inquiryId}
            bookingId={bookingId}
            setSelectedPackage={setSelectedPackage}
            fetchedFormData={fetchedFormData}
          />
        </Tab>

        <Tab
          title="Payment Registry & History"
          eventKey="payment"
          disabled={!bookingId || !selectedPackage?.id}
          mountOnEnter>
          <BookingPayment
            bookingInfo={selectedBooking}
            selectedPackage={selectedPackage}
          />
        </Tab>
      </Tabs>

      {/* {activeTab === 'setup' ? (
        <BookingFormBody
          inquiryId={inquiryId}
          bookingId={bookingId}
          setSelectedPackage={setSelectedPackage}
          fetchedFormData={fetchedFormData}
        />
      ) : (
        <BookingPayment
          bookingInfo={selectedBooking}
          selectedPackage={selectedPackage}
        />
      )} */}
    </div>
  );
};


import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookingForm } from './booking-form.component';
import TourPageTitle from '../common/TourPageTitle';
import { BookingPayment } from './booking-payment.component';

export const PackageBookingSetup = () => {
  const [searchParams] = useSearchParams();
  const inquiryIdSearchParamValue = searchParams.get('inquiryId');
  const bookingIdSearchParamValue = searchParams.get('bookingId');
  const [inquiryType, setInquiryType] = useState(); // 1 = General, 2 = Tour Spesific
  const [activeTab, setActiveTab] = useState('setup');

  return (
    <div>
      <TourPageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

      <div className="d-flex justify-content-between my-4">
        <h4 className="fs-2">Package Booking</h4>
        <Link
          style={{
            backgroundColor: '#EAE0FF',
            height: '2.5rem',
            width: '8rem',
            fontSize: '0.8rem',
            border: '2px solid #362465',
            borderRadius: '5px',
            pointerEvents:
              inquiryIdSearchParamValue || bookingIdSearchParamValue
                ? 'auto'
                : 'none'
          }}
          className="d-flex justify-content-center align-items-center"
          to={
            bookingIdSearchParamValue
              ? '/booked-package'
              : inquiryType === 1
              ? '/general-inquiry'
              : '/tour-package-inquiry'
          }>
          Back to List View
        </Link>
      </div>

      <div className="d-flex mb-4" style={{ width: 'fit-content' }}>
        <div
          role="button"
          onClick={() => {
            setActiveTab('setup');
          }}
          className={`user-select-none px-3 py-2 border-bottom ${
            activeTab === 'setup'
              ? 'fw-bold border-primary border-4'
              : 'border-light border-2'
          }`}>
          Booking
        </div>
        <div
          role="button"
          onClick={() => {
            setActiveTab('payment');
          }}
          className={`user-select-none px-3 py-2 border-bottom border-2 ${
            activeTab === 'payment'
              ? 'fw-bold border-primary border-4'
              : 'border-light border-2'
          }`}>
          Payment Request & History
        </div>
      </div>
      {activeTab === 'setup' ? (
        <BookingForm setInquiryType={setInquiryType} />
      ) : (
        <BookingPayment />
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookingForm } from './booking-form.component';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';

export const PackageBookingSetup = () => {
  const [searchParams] = useSearchParams();
  const inquiryIdSearchParamValue = searchParams.get('inquiryId');
  const bookingIdSearchParamValue = searchParams.get('bookingId');
  const [inquiryType, setInquiryType] = useState(); // 1 = General, 2 = Tour Spesific

  return (
    <div>
      <PageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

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

      <BookingForm setInquiryType={setInquiryType} />
    </div>
  );
};

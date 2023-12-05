import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookingForm } from './booking-form.component';
import TourPageTitle from '../common/TourPageTitle';
import { BookingPayment } from './booking-payment.component';
import { SearchableSelect } from '../common/searchable-select.component';
import { useDebounce } from '../../hooks/useDebounce';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import {
  PACKAGE_BOOKING_CREATE,
  PACKAGE_BOOKING_CREATE_FROM_INQUIRY,
  PACKAGE_BOOKING_UPDATE
} from '../../constants/constants';
import { BookingFormHead } from './booking-form-head.component';

export const PackageBookingSetup = () => {
  const { state, key } = useLocation();
  const inquiryId = state?.inquiryId;
  const bookingId = state?.bookingId;

  const [activeTab, setActiveTab] = useState('setup');
  const [fetchedFormData, setFetchedFormData] = useState({});

  const [selectedBooking, setSelectedBooking] = useState();
  const [selectedPackage, setSelectedPackage] = useState(); // value from api response, or from booking form input

  return (
    <div>
      <TourPageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

      <BookingFormHead
        key={key}
        inquiryId={inquiryId}
        bookingId={bookingId}
        selectedPackage={selectedPackage}
        setSelectedPackage={setSelectedPackage}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setFetchedFormData={setFetchedFormData}
        setSelectedBooking={setSelectedBooking}
      />

      {activeTab === 'setup' ? (
        <BookingForm
          key={key}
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
      )}
    </div>
  );
};

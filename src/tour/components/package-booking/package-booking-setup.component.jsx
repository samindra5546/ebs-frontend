import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookingForm } from './booking-form.component';
import TourPageTitle from '../common/TourPageTitle';
import { BookingPayment } from './booking-payment.component';
import { SearchableSelect } from '../common/searchable-select.component';
import { useDebounce } from '../../hooks/useDebounce';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import {
  PACKAGE_BOOKING_CREATE,
  PACKAGE_BOOKING_CREATE_FROM_INQUIRY,
  PACKAGE_BOOKING_UPDATE
} from '../../constants/constants';

export const PackageBookingSetup = () => {
  const navigate = useNavigate();
  const { state, key } = useLocation();
  const inquiryId = state?.inquiryId;
  const bookingId = state?.bookingId;
  console.log(
    '📢[package-booking-setup.component.jsx:23]: inquiryId: ',
    inquiryId
  );
  console.log(
    '📢[package-booking-setup.component.jsx:25]: bookingId: ',
    bookingId
  );

  const [fetchedFormData, setFetchedFormData] = useState({});

  const { control, setValue } = useForm({
    mode: 'all',
    resolver: yupResolver(
      yup.object().shape({
        inquiryId: yup.number().notRequired(),
        bookingId: yup.number().notRequired()
      })
    ),
    defaultValues: {
      inquiryId: null,
      bookingId: null
    }
  });

  const [selectedBooking, setSelectedBooking] = useState();
  const [selectedPackage, setSelectedPackage] = useState(); // value from api response, or from booking form input
  useEffect(() => {
    if (!bookingId && !selectedPackage?.id) {
      setActiveTab('setup');
    }
  }, [bookingId, selectedPackage?.id]);

  const [activeTab, setActiveTab] = useState('setup');

  const [tourInquirySearchTerm, setTourInquirySearchTerm] = useState('');
  const [tourBookingSearchTerm, setTourBookingSearchTerm] = useState('');

  const debouncedTourInquirySearchTerm = useDebounce(
    tourInquirySearchTerm,
    500
  );
  const debouncedTourBookingSearchTerm = useDebounce(
    tourBookingSearchTerm,
    500
  );

  // this is invoked by query parameter "inquiryId"
  // fetches booking data by inquiry id
  // this response data has to be the same format as fetched by bookingId
  const { data: inquiryData } = useTourQuery(
    ['booking-form-data', inquiryId],
    `/tourInquiries/${inquiryId}`,
    {
      refetchOnMount: true,
      onSuccess: (data) => {
        setTourInquirySearchTerm(data?.inquiryNumber);

        if (data?.inquiryNumber && data?.tourInquiryId) {
          setValue('inquiryId', data?.tourInquiryId);
        }
        setFetchedFormData(data);
        setSelectedPackage({
          id: data?.tourPackageId,
          code: data?.packageCode,
          name: data?.packageName
        });
      },
      onError: () => {
        navigate(PACKAGE_BOOKING_CREATE);
      },
      enabled: !!inquiryId
    }
  );

  // this is invoked by query parameter "bookingId"
  // fetches booking data by booking id
  // this response data has to be the same format as fetched by inquiryId
  const { data: bookingData } = useTourQuery(
    ['booking-form-data', bookingId],
    `/tourBookings/${bookingId}`,
    {
      refetchOnMount: true,
      onSuccess: (data) => {
        setTourInquirySearchTerm(data?.inquiryNumber);
        setTourBookingSearchTerm(data?.bookingNumber);

        if (data?.bookingNumber && data?.id) {
          setValue('bookingId', data?.id);
        }
        if (data?.inquiryNumber && data?.tourInquiryId) {
          setValue('inquiryId', data?.tourInquiryId);
        }
        setFetchedFormData(data);
        setSelectedPackage({
          id: data?.tourPackageId,
          code: data?.packageCode,
          name: data?.packageName
        });
        setSelectedBooking({
          id: data?.id,
          businessId: data?.bookingNumber
        });
      },
      onError: () => {
        navigate(PACKAGE_BOOKING_CREATE);
      },
      enabled: !!bookingId
    }
  );

  // this uses debounced react-select server-side search
  const { data: inquiryDropdown } = useTourQuery(
    ['tour-inquiries', debouncedTourInquirySearchTerm],
    `/tourInquiryResponses/inquiryNumber/list${
      debouncedTourInquirySearchTerm &&
      `?inquiryNumber=${debouncedTourInquirySearchTerm}`
    }`,
    {
      select: (data) => {
        const dropdownData = data?.map((tourInquiry) => ({
          label: tourInquiry?.displayName || tourInquiry?.name,
          value: tourInquiry?.id
        }));

        // any inquiry associated with booking is not available in the dropdownData list
        // so we have to append it to the dropdown list in this case
        if (bookingData?.inquiryNumber && bookingData?.tourInquiryId) {
          dropdownData.push({
            label: bookingData?.inquiryNumber,
            value: bookingData?.tourInquiryId
          });
        }

        // if (inquiryData?.inquiryNumber && inquiryData?.tourInquiryId) {
        //   // Inquiry id may not always exist in the dropdown data
        //   const inquiryExists =
        //     data?.findIndex(
        //       (inquiry) => inquiry?.id === inquiryData?.tourInquiryId
        //     ) !== -1
        //       ? true
        //       : false;
        //   if (!inquiryExists) {
        //     dropdownData.push({
        //       label: inquiryData?.inquiryNumber,
        //       value: inquiryData?.tourInquiryId
        //     });
        //   }
        // }

        // if (bookingData?.inquiryNumber && bookingData?.tourInquiryId) {
        //   // Inquiry id may not always exist in the dropdown data
        //   const inquiryExists =
        //     data?.findIndex(
        //       (inquiry) => inquiry?.id === bookingData?.tourInquiryId
        //     ) !== -1
        //       ? true
        //       : false;
        //   if (!inquiryExists) {
        //     dropdownData.push({
        //       label: bookingData?.inquiryNumber,
        //       value: bookingData?.tourInquiryId
        //     });
        //   }
        // }

        return dropdownData;
      }
    }
  );

  // this uses debounced react-select server-side search
  const { data: bookingDropdown } = useTourQuery(
    ['tour-bookings', debouncedTourBookingSearchTerm],
    `/tourBookings/bookingNumber/list${
      debouncedTourBookingSearchTerm &&
      `?bookingNumber=${debouncedTourBookingSearchTerm}`
    }`,
    {
      select: (data) => {
        const dropdownData = data?.map((tourBooking) => ({
          label: tourBooking?.displayName || tourBooking?.name,
          value: tourBooking?.id
        }));

        // if (bookingData?.bookingNumber && bookingData?.id) {
        //   // bookingId may not always exist inside the dropdown data
        //   const bookingExists =
        //     data?.findIndex((booking) => booking?.id === bookingData?.id) !== -1
        //       ? true
        //       : false;
        //   if (!bookingExists) {
        //     dropdownData.push({
        //       label: bookingData?.bookingNumber,
        //       value: bookingData?.id
        //     });
        //   }
        // }

        return dropdownData;
      }
    }
  );

  return (
    <div>
      <TourPageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

      <div className="d-flex justify-content-between my-4">
        <h4 className="fs-2">Package Booking</h4>
        {inquiryData?.tourInquiryId || bookingData?.id ? (
          <Link
            style={{
              backgroundColor: '#EAE0FF',
              height: '2.5rem',
              width: '8rem',
              fontSize: '0.8rem',
              border: '2px solid #362465',
              borderRadius: '5px'
            }}
            className="d-flex justify-content-center align-items-center"
            to={
              bookingData?.id
                ? '/booked-package'
                : inquiryData?.inquiryType === 1
                ? '/general-inquiry'
                : '/tour-package-inquiry'
            }>
            Back to List View
          </Link>
        ) : null}
      </div>

      {/* Search Info Section */}
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Search Info</h4>
        </div>
        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-xl-6">
                <SearchableSelect
                  fieldName="inquiryId"
                  label="Inquiry ID"
                  items={inquiryDropdown}
                  onChange={(val) => {
                    if (val?.value) {
                      navigate(PACKAGE_BOOKING_CREATE_FROM_INQUIRY, {
                        state: {
                          inquiryId: val?.value
                        }
                      });
                    } else {
                      navigate(PACKAGE_BOOKING_CREATE);
                    }
                  }}
                  onInputChange={(val) => {
                    if (val?.length > 0) {
                      setTourInquirySearchTerm(val);
                    }
                  }}
                  control={control}
                />
              </div>
              <div className="col-xl-6">
                <SearchableSelect
                  fieldName="bookingId"
                  label="Booking ID"
                  items={bookingDropdown}
                  onChange={(val) => {
                    if (val?.value) {
                      navigate(PACKAGE_BOOKING_UPDATE, {
                        state: {
                          bookingId: val?.value
                        }
                      });
                    } else {
                      navigate(PACKAGE_BOOKING_CREATE);
                    }
                  }}
                  onInputChange={(val) => {
                    if (val?.length > 0) {
                      setTourBookingSearchTerm(val);
                    }
                  }}
                  control={control}
                />
              </div>
            </div>
          </div>
        </div>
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
            if (bookingId && selectedPackage?.id) {
              setActiveTab('payment');
            }
          }}
          style={
            bookingId && selectedPackage?.id ? {} : { cursor: 'not-allowed' }
          }
          className={`${
            bookingId && selectedPackage?.id ? '' : 'text-muted'
          } user-select-none px-3 py-2 border-bottom border-2 ${
            activeTab === 'payment'
              ? 'fw-bold border-primary border-4'
              : 'border-light border-2'
          }`}>
          Payment Request & History
        </div>
      </div>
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

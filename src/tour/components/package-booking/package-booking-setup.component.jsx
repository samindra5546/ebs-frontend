import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookingForm } from './booking-form.component';
import TourPageTitle from '../common/TourPageTitle';
import { BookingPayment } from './booking-payment.component';
import { SearchableSelect } from '../common/searchable-select.component';
import { useDebounce } from '../../hooks/useDebounce';
import { useTourQuery } from '$tour/tour-api/tourQueryClient';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

export const PackageBookingSetup = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const inquiryIdSearchParamValue = searchParams.get('inquiryId');
  const bookingIdSearchParamValue = searchParams.get('bookingId');

  useEffect(() => {
    if (!inquiryIdSearchParamValue && !bookingIdSearchParamValue) {
      reset();
      setSelectedPackage({});
      setFetchedFormData({});
    }
  }, [inquiryIdSearchParamValue, bookingIdSearchParamValue]);

  const { control, setValue, reset, watch } = useForm({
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

  const [inquiryId, bookingId] = watch(['inquiryId', 'bookingId']);
  const [selectedBooking, setSelectedBooking] = useState();
  const [selectedPackage, setSelectedPackage] = useState(); // value from api response, or from booking form input
  useEffect(() => {
    if (!bookingId && !selectedPackage?.id) {
      setActiveTab('setup');
    }
  }, [bookingId, selectedPackage?.id]);

  const [inquiryType, setInquiryType] = useState(); // 1 = General, 2 = Tour Spesific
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

  // removing search params will auto trigger full reset in the form
  const removeSearchParams = () => {
    setSearchParams((params) => params.delete('inquiryId'));
    setSearchParams((params) => params.delete('bookingId'));
  };

  const [fetchedFormData, setFetchedFormData] = useState({});

  // this is invoked by query parameter "inquiryId"
  // fetches booking data by inquiry id
  // this response data has to be the same format as fetched by bookingId
  const { data: inquiryIdBasedBookingData } = useTourQuery(
    ['booking-form-data', inquiryIdSearchParamValue],
    `/tourInquiries/${inquiryIdSearchParamValue}`,
    {
      onSuccess: (data) => {
        if (data?.inquiryNumber && data?.tourInquiryId) {
          setValue('inquiryId', data?.tourInquiryId);
        }
        setFetchedFormData(data);
        setInquiryType(data?.inquiryType);
        setSelectedPackage({
          id: data?.tourPackageId,
          code: data?.packageCode,
          name: data?.packageName
        });
      },
      onError: () => {
        removeSearchParams();
      },
      enabled: !!inquiryIdSearchParamValue
    }
  );

  // this is invoked by query parameter "bookingId"
  // fetches booking data by booking id
  // this response data has to be the same format as fetched by inquiryId
  const { data: bookingIdBasedBookingData } = useTourQuery(
    ['booking-form-data', bookingIdSearchParamValue],
    `/tourBookings/${bookingIdSearchParamValue}`,
    {
      onSuccess: (data) => {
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
        removeSearchParams();
      },
      enabled: !!bookingIdSearchParamValue
    }
  );

  // this uses debounced react-select server-side search
  const { data: tourInquiryDropdown } = useTourQuery(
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
        if (
          inquiryIdBasedBookingData?.inquiryNumber &&
          inquiryIdBasedBookingData?.tourInquiryId
        ) {
          // Inquiry id may not always exist in the dropdown data
          const inquiryExists =
            data?.findIndex(
              (inquiry) =>
                inquiry?.id === inquiryIdBasedBookingData?.tourInquiryId
            ) !== -1
              ? true
              : false;
          if (!inquiryExists) {
            dropdownData.push({
              label: inquiryIdBasedBookingData?.inquiryNumber,
              value: inquiryIdBasedBookingData?.tourInquiryId
            });
          }
        }

        if (
          bookingIdBasedBookingData?.inquiryNumber &&
          bookingIdBasedBookingData?.tourInquiryId
        ) {
          // Inquiry id may not always exist in the dropdown data
          const inquiryExists =
            data?.findIndex(
              (inquiry) =>
                inquiry?.id === bookingIdBasedBookingData?.tourInquiryId
            ) !== -1
              ? true
              : false;
          if (!inquiryExists) {
            dropdownData.push({
              label: bookingIdBasedBookingData?.inquiryNumber,
              value: bookingIdBasedBookingData?.tourInquiryId
            });
          }
        }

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

        if (
          bookingIdBasedBookingData?.bookingNumber &&
          bookingIdBasedBookingData?.id
        ) {
          // bookingId may not always exist inside the dropdown data
          const bookingExists =
            data?.findIndex(
              (booking) => booking?.id === bookingIdBasedBookingData?.id
            ) !== -1
              ? true
              : false;
          if (!bookingExists) {
            dropdownData.push({
              label: bookingIdBasedBookingData?.bookingNumber,
              value: bookingIdBasedBookingData?.id
            });
          }
        }

        return dropdownData;
      }
    }
  );

  return (
    <div>
      <TourPageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

      <div className="d-flex justify-content-between my-4">
        <h4 className="fs-2">Package Booking</h4>
        {inquiryIdSearchParamValue || bookingIdSearchParamValue ? (
          <Link
            style={{
              backgroundColor: '#EAE0FF',
              height: '2.5rem',
              width: '8rem',
              fontSize: '0.8rem',
              border: '2px solid #362465',
              borderRadius: '5px'
              // pointerEvents:
              //   inquiryIdSearchParamValue || bookingIdSearchParamValue
              //     ? 'auto'
              //     : 'none'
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
                  items={tourInquiryDropdown}
                  onChange={(val) => {
                    setSearchParams((params) => {
                      if (val) {
                        reset();
                        removeSearchParams();
                        params.set('inquiryId', val?.value);
                      } else {
                        // when clear (x) button is clicked
                        removeSearchParams();
                        setTourInquirySearchTerm('');
                        setTourBookingSearchTerm('');
                      }
                      return params;
                    });
                  }}
                  onInputChange={(val) => {
                    setTourInquirySearchTerm(val);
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
                    setSearchParams((params) => {
                      if (val) {
                        reset();
                        removeSearchParams();
                        params.set('bookingId', val?.value);
                      } else {
                        // when clear (x) button is clicked
                        removeSearchParams();
                        setTourInquirySearchTerm('');
                        setTourBookingSearchTerm('');
                      }
                      return params;
                    });
                  }}
                  onInputChange={(val) => {
                    setTourBookingSearchTerm(val);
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
          inquiryId={inquiryId}
          bookingId={bookingId}
          setInquiryType={setInquiryType}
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

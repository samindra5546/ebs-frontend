import moment from 'moment';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { TravellerStatusTable } from './TravellerStatusTable';
import { useLocation } from 'react-router-dom';
import CreatableSelect from 'react-select/creatable';
import { useGetQuery, usePutMutation } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';

export const TravellerStatusSetup = () => {
  const { state } = useLocation();
  const [stateBookingInquiryNumber, setStateBookingInquiryNumber] = useState(
    state?.inquiryNumber
  );
  const inputFormRef = useRef(null);
  const travelerTableRef = useRef(null);
  const inquiryNumberSearchRef = useRef(null);
  const requestDateRef = useRef(null);
  const visaCountryRef = useRef(null);
  const visaServiceRef = useRef(null);
  const visaTypeRef = useRef(null);
  const visaModeRef = useRef(null);
  const customerNameRef = useRef(null);
  const customerMobileRef = useRef(null);
  const customerEmailRef = useRef(null);
  const customerRemarksRef = useRef(null);
  const [remarksLengthError, setRemarksLengthError] = useState(false);
  const [bookingId, setBookingId] = useState(null);
  const [initialBookingStatus, setInitialBookingStatus] = useState('');
  const [selectedBookingStatus, setSelectedBookingStatus] = useState('');
  const [travellerList, setTravellerList] = useState([]);
  const [selectedInquiryNumber, setSelectedInquiryNumber] = useState([]);
  const [initialTravellerStatus, setInitialTravellerStatus] = useState(
    new Map()
  );
  const [currentTravellerStatus, setCurrentTravellerStatus] = useState(
    new Map()
  );
  const [useCustomSearchResult, setUseCustomSearchResult] = useState(false);
  const [inquiryNumberForSearch, setInquiryNumberForSearch] = useState('');
  const [menuIsOpen, setMenuIsOpen] = useState(false);
  const [isManualSearch, setIsManualSearch] = useState(false);
  const dashedPlaceholder = '---------------';
  const [mailData, setMailData] = useState({});

  const cancelStatusCode = 6;
  const mailEligibleStatusCode = [3, 4, 5, 6];

  const customReactSelectStyles = {
    control: (defaultStyles) => ({
      ...defaultStyles,
      padding: '0 !important',
      fontSize: '1rem',
      fontWeight: '400',
      lineHeight: '1.5',
      color: '#212529',
      backgroundColor: '#fff',
      border: '1px solid #9568ff !important',
      borderRadius: '0.625rem'
    })
  };

  const formatDateForDisplay = (date) => {
    return moment(date).format('DD-MMM-YYYY');
  };

  const handleInquiryNumberChange = async (selectedItem) => {
    setMenuIsOpen(false);
    setIsManualSearch(false);
    if (selectedItem) {
      await setBookingId(parseInt(selectedItem?.value?.bookingId));
      setSelectedInquiryNumber(selectedItem);
      setMenuIsOpen(false);
      if (bookingId) {
        bookingIdInquirySearchRefetch();
      }
    } else {
      clearForm();
    }
  };

  const populateBookingData = (data) => {
    visaCountryRef.current.value = data.country;
    visaServiceRef.current.value = data.visaService;
    visaTypeRef.current.value = data.visaType;
    visaModeRef.current.value = data.visaMode;
    customerNameRef.current.value = data.customerName;
    customerMobileRef.current.value = data.customerMobile;
    customerEmailRef.current.value = data.customerEmail;
    requestDateRef.current.value = formatDateForDisplay(data.requestDate);
  };

  const { data: inquiryNumbers = [], refetch: refetchInquiryNumbers } =
    useGetQuery(
      ['inquiry_number_search'],
      `/visaBooking/travellerStatusInquiries`,
      {
        select: (value) =>
          value?.map((item) => ({
            label: item.inquiryNumber,
            value: item
          })),
        refetchOnMount: true
      }
    );

  useEffect(() => {
    let found = false;
    inquiryNumbers?.map((item) => {
      if (item?.label === stateBookingInquiryNumber) {
        setSelectedInquiryNumber(item);
        handleInquiryNumberChange(item);
        setStateBookingInquiryNumber(null);
        found = true;
      }
    });
    if (!found) {
      setInquiryNumberForSearch(stateBookingInquiryNumber);
      if (inquiryNumberForSearch) {
        requestIdInquirySearchRefetch();
      }
    }
  }, [stateBookingInquiryNumber]);

  const {
    data: requestIdInquirySearchResult = [],
    refetch: requestIdInquirySearchRefetch
  } = useGetQuery(
    [
      'request_id_inquiry_number_search',
      inquiryNumberForSearch,
      stateBookingInquiryNumber
    ],
    `/visaBooking/searchTravellerStatusInquiries/${inquiryNumberForSearch}`,
    {
      enabled: !!inquiryNumberForSearch,
      select: (value) =>
        value?.map((item) => ({
          label: item.inquiryNumber,
          value: item
        })),
      onSuccess: (response) => {
        if (response) {
          if (isManualSearch) {
            setMenuIsOpen(true);
          } else {
            if (response[0]?.value?.bookingId) {
              setBookingId(parseInt(response[0]?.value?.bookingId));
            }
            setSelectedInquiryNumber(response[0]);
          }
          if (stateBookingInquiryNumber) {
            setStateBookingInquiryNumber(null);
          }
        }
      }
    }
  );

  const {
    data: bookingIdInquirySearchResult,
    refetch: bookingIdInquirySearchRefetch,
    isLoading: travellerListLoading
  } = useGetQuery(
    ['booking_id_inquiry_number_search', bookingId],
    `/visaBooking/searchInquiryByBookingId/${bookingId}`,
    {
      enabled: !!bookingId,
      onSuccess: (response) => {
        populateBookingData(response?.bookingData);
        setInitialBookingStatus(response?.bookingData?.bookingStatus);
        setSelectedBookingStatus(response?.bookingData?.bookingStatus);
        refetchMailData();
      }
    }
  );

  const { data: bookingStatusList } = useGetQuery(
    ['booking_status'],
    `/visaBooking/bookingStatusDropdown`
  );

  const { data: fetchedMailData = [], refetch: refetchMailData } = useGetQuery(
    ['mail_data', bookingId],
    `/email/getEmailData?id=${bookingId}&area=VISA_BOOKING_STATUS_UPDATE`,
    {
      enabled: false,
      onSuccess: (data) => {
        setMailData(data);
      }
    }
  );

  const { mutate: tsUpdateMutate } = usePutMutation(
    `/visaBooking/bookingTravellerStatus`,
    {
      onSuccess: (response) => {
        setInitialBookingStatus(parseInt(selectedBookingStatus));
        setInitialTravellerStatus(new Map(currentTravellerStatus));
        refetchInquiryNumbers();
        refetchMailData();
      }
    }
  );

  useEffect(() => {
    if (bookingIdInquirySearchResult) {
      setTravellerList(bookingIdInquirySearchResult?.travellerData);
      const travellerStatusMap =
        bookingIdInquirySearchResult?.travellerData?.map((item) => [
          item.travellerId,
          item.visaStatus
        ]);
      setInitialTravellerStatus(new Map(travellerStatusMap));
      setCurrentTravellerStatus(new Map(travellerStatusMap));
    }
  }, [bookingIdInquirySearchResult]);

  const handleBookingStatusUpdateSubmit = () => {
    if (selectedInquiryNumber) {
      if (parseInt(selectedBookingStatus) === cancelStatusCode) {
        travelerTableRef.current.applyToAllTravellerStatus(cancelStatusCode);
      }
      const data = {};
      data.bookingId = bookingId;
      data.bookingStatus = parseInt(selectedBookingStatus);
      data.travellersStatus = [];
      for (let key of currentTravellerStatus.keys()) {
        const value = currentTravellerStatus.get(key);
        data.travellersStatus.push({ travellerId: key, status: value });
      }
      tsUpdateMutate(data);
    }
  };

  const clearForm = () => {
    setUseCustomSearchResult(false);
    setSelectedInquiryNumber(null);
    setBookingId(null);
    setInitialBookingStatus('');
    setSelectedBookingStatus('');
    visaCountryRef.current.value = dashedPlaceholder;
    visaServiceRef.current.value = dashedPlaceholder;
    visaTypeRef.current.value = dashedPlaceholder;
    visaModeRef.current.value = dashedPlaceholder;
    customerNameRef.current.value = dashedPlaceholder;
    customerMobileRef.current.value = dashedPlaceholder;
    customerEmailRef.current.value = dashedPlaceholder;
    customerRemarksRef.current.value = '';
    requestDateRef.current.value = dashedPlaceholder;
    setTravellerList([]);
  };

  const resetToInitialBookingStatus = () => {
    setSelectedBookingStatus(initialBookingStatus);
    setCurrentTravellerStatus(new Map(initialTravellerStatus));
  };

//   const prepareMailData = () => {
//     if (fetchedMailData) {
//       mailData.toMail = [fetchedMailData?.toEmail];
//       mailData.ccMail = [fetchedMailData?.ccEmail];
//       mailData.subject = fetchedMailData?.subject;
//       mailData.body = fetchedMailData?.body;
//       mailData.remarks = customerRemarksRef.current.value;
//     }
//   };

  const handleInquiryNumberSearch = (value) => {
    if (inquiryNumbers.findIndex((item) => item.label === value) === -1) {
      clearForm();
      setIsManualSearch(true);
      setInquiryNumberForSearch(value);
      setUseCustomSearchResult(true);
      if (inquiryNumberForSearch) {
        requestIdInquirySearchRefetch();
      }
    }
  };

  const isValidInquirySearchOption = (value) => {
    const valueIndex = inquiryNumbers?.filter((item) =>
      item.label.toLowerCase().match(value.toLowerCase())
    );
    return value.trim() !== '' && valueIndex.length <= 0;
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />

      <PageTitle
        activeMenu="Traveler Wise Status Update"
        motherMenu="Visa Service"
        pageContent="Traveler Wise Status Update"
      />

      <div>
        <div className="row">
          <div className="mt-2 mb-4">
            <h1 className="fw-bold fs-32" style={{ color: '#362465' }}>
              Traveler Wise Status Update
            </h1>
          </div>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Search Info</h4>
              </div>
              <div className="card-body">
                <div className="row justify-content-md-center">
                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">
                      Request ID
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div>
                      <CreatableSelect
                        isClearable={true}
                        menuIsOpen={menuIsOpen}
                        onMenuOpen={() => setMenuIsOpen(true)}
                        onMenuClose={() => setMenuIsOpen(false)}
                        ref={inquiryNumberSearchRef}
                        value={selectedInquiryNumber}
                        inputId="selectInputElement"
                        noOptionsMessage={() => 'No Request ID Found'}
                        isValidNewOption={isValidInquirySearchOption}
                        onChange={handleInquiryNumberChange}
                        onCreateOption={handleInquiryNumberSearch}
                        options={
                          useCustomSearchResult
                            ? requestIdInquirySearchResult
                            : inquiryNumbers
                        }
                        formatCreateLabel={(value) => `Search For: ${value}`}
                        placeholder="Select a Request ID"
                        styles={customReactSelectStyles}
                      />
                    </div>
                  </div>

                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">Request Date</label>
                    <div>
                      <input
                        ref={requestDateRef}
                        disabled
                        type="text"
                        className="form-control"
                        placeholder={dashedPlaceholder}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Visa Service Info</h4>
              </div>
              <div className="card-body">
                <div className="row justify-content-md-center">
                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">Visa Country</label>
                    <div>
                      <input
                        ref={visaCountryRef}
                        disabled
                        type="text"
                        className="form-control"
                        placeholder={dashedPlaceholder}
                      />
                    </div>
                  </div>

                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">Visa Service</label>
                    <div>
                      <input
                        ref={visaServiceRef}
                        disabled
                        type="text"
                        className="form-control"
                        placeholder={dashedPlaceholder}
                      />
                    </div>
                  </div>

                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">Visa Type</label>
                    <div>
                      <input
                        ref={visaTypeRef}
                        disabled
                        type="text"
                        className="form-control"
                        placeholder={dashedPlaceholder}
                      />
                    </div>
                  </div>

                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">Visa Mode</label>
                    <div>
                      <input
                        ref={visaModeRef}
                        disabled
                        type="text"
                        className="form-control"
                        placeholder={dashedPlaceholder}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Booking Customer Info</h4>
              </div>
              <div className="card-body">
                <div className="row justify-content-md-center">
                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">Customer Name</label>
                    <div>
                      <input
                        ref={customerNameRef}
                        disabled
                        type="text"
                        className="form-control"
                        placeholder={dashedPlaceholder}
                      />
                    </div>
                  </div>

                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">Phone Number</label>
                    <div>
                      <input
                        ref={customerMobileRef}
                        disabled
                        type="text"
                        className="form-control"
                        placeholder={dashedPlaceholder}
                      />
                    </div>
                  </div>

                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">Email Address</label>
                    <div>
                      <input
                        ref={customerEmailRef}
                        disabled
                        type="text"
                        className="form-control"
                        placeholder={dashedPlaceholder}
                      />
                    </div>
                  </div>

                  <div className="col col-6 form-group mb-3">
                    <label className="col-form-label">
                      Status Update
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div>
                      <select
                        className="form-select"
                        onChange={(e) => {
                          setSelectedBookingStatus(e.target.value);
                        }}>
                        <option value="" hidden>
                          --Select--
                        </option>
                        {bookingStatusList?.map((item) => (
                          <option
                            key={item.value}
                            value={item.value}
                            selected={item.value === selectedBookingStatus}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="col col-12 form-group mb-3 row">
                    <label className="col-form-label px-0">Remarks</label>
                    <textarea
                      ref={customerRemarksRef}
                      rows="2"
                      className="form-control"
                      placeholder="Enter Remarks"
                      onChange={() =>
                        setRemarksLengthError(
                          customerRemarksRef.current.value.length > 300
                        )
                      }></textarea>
                    {remarksLengthError && (
                      <p className="text-danger mt-2 mb-0 p-0">
                        Remarks cannot exceed 300 characters
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <div className="row">
              <div className="col-lg-12 p-0 text-end">
                <button
                  type="button"
                  className={`btn btn-secondary me-4 ${!bookingId ? 'disabled' : ''}`}
                  onClick={() => {
                    travelerTableRef.current.applyToAllTravellerStatus(
                      parseInt(selectedBookingStatus)
                    );
                  }}>
                  Apply To All
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="mt-4 mb-4">
            <h1 className="fw-bold fs-32" style={{ color: '#362465' }}>
              Traveler List
            </h1>
          </div>
          <div className="col-lg-12">
            <TravellerStatusTable
              ref={travelerTableRef}
              bookingId={bookingId}
              bookingStatusList={bookingStatusList}
              mailData={mailData}
            //   prepareMailData={prepareMailData}
              initialBookingStatus={initialBookingStatus}
              mailEligibleStatusCode={mailEligibleStatusCode}
              selectedInquiryNumber={selectedInquiryNumber}
              customerRemarksRef={customerRemarksRef}
              travellerList={travellerList}
              travellerListLoading={travellerListLoading}
              initialTravellerStatus={initialTravellerStatus}
              currentTravellerStatus={currentTravellerStatus}
              resetToInitialBookingStatus={resetToInitialBookingStatus}
              handleBookingStatusUpdateSubmit={handleBookingStatusUpdateSubmit}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
};

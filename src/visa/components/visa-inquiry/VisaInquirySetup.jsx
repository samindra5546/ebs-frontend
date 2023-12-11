import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import React, {Fragment, useRef, useState} from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';
import * as yup from 'yup';
import TourPageTitle from "../../../tour/components/common/TourPageTitle";
import {useVisaPost, useVisaPut, useVisaQuery} from "../../visa-api/visaQueryClient";
import VisaInquiryCreateMailModal from "./VisaInquiryCreateMailModal";

export const VisaInquirySetup = () => {
  const inputFormRef = useRef(null);
  const inquiryNumberSearchRef = useRef(null);
  const inquiryNumberRef = useRef(null);
  const countrySearchRef = useRef(null);
  const visaServiceSearchRef = useRef(null);
  const requestDateRef = useRef(null);
  const visaTypeRef = useRef(null);
  const [isCreate, setIsCreate] = useState(true);
  const [isReRequest, setIsReRequest] = useState(false);
  const [savedInquiryId, setSavedInquiryId] = useState('');
  const [selectedJourneyDate, setSelectedJourneyDate] = useState('');
  const [selectedInquiryNumber, setSelectedInquiryNumber] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState([]);
  const [selectedVisaService, setSelectedVisaService] = useState([]);
  const [visaServices, setVisaServices] = useState([]);
  const [visaServiceId, setVisaServiceId] = useState('');
  const [showMailModal, setShowMailModal] = useState(false);
  const [mailData, setMailData] = useState({});
  const dashedPlaceholder = "---------------";
  const noErrorValueForSelect = "_";
  const mobileNumberPattern = /^(\+?\d{9,15})$/;
  const emailAddressPattern = /^[a-zA-Z0-9_]{1,40}@[a-zA-Z0-9_]{1,20}(\.[a-zA-Z0-9_]{1,10})+$/;
  const buttonBgColorPrimary = '#362465';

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

  const changeToReRequestType = (type) => {
    if (type === 1) {
      setIsReRequest(true);
      setValue('isReRequest', true);
    } else {
      setIsReRequest(false);
      setValue('isReRequest', false);
    }
  };

  const viSchema = yup
    .object({
      customerName: yup
        .string()
        .trim()
        .required('Name is required')
        .max(100, 'Customer name cannot exceed 100 characters'),
      customerEmail: yup
        .string()
        .trim()
        .required('Email is required')
        .matches(emailAddressPattern, "Must be a valid email address")
        .max(100, "Email address cannot exceed 100 characters"),
      customerMobile: yup
        .string()
        .trim()
        .required('Mobile number is required')
        .matches(mobileNumberPattern, "Enter a valid Mobile Number"),
      journeyDate: yup.string().required('Journey Date is required'),
      noOfTravellers: yup
        .number()
        .required('No of Travellers is required')
        .typeError('Must be a number')
        .min(1, 'No of Travellers must be greater than 0')
        .max(999, 'Number of Travellers cannot exceed 999'),
      inquiryMessage: yup
        .string()
        .trim()
        .max(1000, 'Remarks cannot exceed 1000 characters'),
      visaCountry: yup
        .string()
        .trim()
        .required("Visa country is required"),
      visaService: yup
        .string()
        .trim()
        .required("Visa service is required"),
      previousInquiryNumber: yup
        .string()
        .trim()
        .nullable()
        .when('isReRequest', {
          is: true,
          then: () =>
            yup
              .string()
              .trim()
              .required("Previous Request ID is required")
        })
    })
    .required();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    setError,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(viSchema)
  });

  const { data: inquiryNumbers, refetch: refetchInquiryNumbers } = useVisaQuery(
    ['inquiry_number_search'],
    `/visaInquiries/inquiryNumbers`
  );

  const inquiryNumberDropdownList = inquiryNumbers?.map((item) => ({
    label: item.inquiryNumber,
    value: item
  }));

  const { data: countries } = useVisaQuery(
    ['visa_countries_search'],
    `/visaInquiries/visaServices`
  );

  const countryList = [];
  if (countries !== null && typeof countries === 'object') {
    for (const [key, value] of Object.entries(countries)) {
      countryList.push({
        label: key,
        value: value
      })
    }
  }

  const { data: fetchedMailData, refetch: refetchMailData } = useVisaQuery(
    ['mail_data', savedInquiryId],
    `/email/getEmailData?id=${savedInquiryId}&area=VISA_INQUIRY_SUBMITTED`, {
     enabled: savedInquiryId !== ''
   }
  );

  const { mutate: viCreateMutation } = useVisaPost(`/visaInquiries`, {
    onSuccess: (response) => {
      setFormValues(response.data);
      setIsCreate(false);
      setSavedInquiryId(response.data.id);
      refetchInquiryNumbers();
      refetchMailData();
    }
  });

  const { mutate: viUpdateMutate } = useVisaPut(`/visaInquiries/${savedInquiryId}`, {
    onSuccess: (response) => {
      setFormValues(response.data);
      setSavedInquiryId(response.data.id);
      refetchInquiryNumbers();
    }
  });

  const onSubmit = (data) => {
    data.visaServiceId = visaServiceId;
    data.isReRequest = isReRequest;
    data.journeyDate = moment(data.journeyDate).format('YYYY-MM-DDTHH:mm:ss.SSS');
    data.previousInquiryNumber = selectedInquiryNumber?.value?.inquiryNumber;

    if (isCreate) {
      viCreateMutation(data);
    } else {
      viUpdateMutate(data);
    }
  };

  const handleInquiryNumberChange = (selectedItem) => {
    setSelectedInquiryNumber(selectedItem);
    const itemData = selectedItem?.value;
    setIsCreate(true);
    if (itemData) {
      clearErrors();
      setSavedInquiryId(itemData.inquiryId);
      setValue('previousInquiryNumber', noErrorValueForSelect);
      const inquiryCountry = countryList?.filter(item => item.label === itemData.visaCountryName);
      setSelectedCountry(inquiryCountry);
      const visaServices = inquiryCountry[0]?.value?.map(item => ({
        label: item.visaServiceName,
        value: item
      }));
      setVisaServices(visaServices);
      const selectedVisaService = visaServices?.filter(item => item.value.visaServiceId === itemData.visaServiceId);
      setSelectedVisaService(selectedVisaService);
      setVisaServiceId(itemData.visaServiceId);
      setValue("customerName", itemData.customerName);
      setValue("customerEmail", itemData.customerEmail);
      setValue("customerMobile", itemData.customerMobile);
      setValue("noOfTravellers", itemData.noOfTravellers);
      setValue("inquiryMessage", itemData.inquiryMessage);
      setValue("visaCountry", noErrorValueForSelect);
      setValue("visaService", itemData.visaServiceId);
      setValue("journeyDate", formatDateForDisplay(itemData.journeyDate));
      inquiryNumberRef.current.value = dashedPlaceholder;
      requestDateRef.current.value = formatDateForDisplay(itemData.dateOfInquiry);
      visaTypeRef.current.value = itemData.visaType;
    } else {
      clearForm();
      setValue("previousInquiryNumber", "");
      setError('previousInquiryNumber', {type: 'required', message: 'Previous Request ID is required'});
    }
  };

  const handleCountryChange = (selectedItem) => {
    if (selectedItem) {
      clearErrors('visaCountry');
      setValue('visaCountry', noErrorValueForSelect);
      setSelectedCountry(selectedItem);
      const visaServices = selectedItem?.value?.map(item => ({
        label: item.visaServiceName,
        value: item
      }));
      setVisaServices(visaServices);
      setSelectedVisaService([]);
      visaTypeRef.current.value = dashedPlaceholder;
    } else {
      setValue('visaCountry', "");
      setValue('visaService', "");
      setSelectedCountry([]);
      setSelectedVisaService([]);
      setVisaServices([]);
      setVisaServiceId('');
      visaTypeRef.current.value = dashedPlaceholder;
      setError('visaCountry', {type: 'required', message: 'Visa country is required'});
      setError('visaService', {type: 'required', message: 'Visa service is required'});
    }
  }

  const handleVisaServiceChange = (selectedItem) => {
    if (selectedItem) {
      clearErrors('visaService');
      setSelectedVisaService(selectedItem);
      setValue('visaService', selectedItem.value.visaServiceId);
      setVisaServiceId(selectedItem.value.visaServiceId);
      visaTypeRef.current.value = selectedItem.value.visaType;
    } else {
      setValue('visaService', "");
      setSelectedVisaService([]);
      setVisaServiceId('');
      visaTypeRef.current.value = dashedPlaceholder;
      setError('visaService', {type: 'required', message: 'Visa service is required'});
    }
  }

  const setFormValues = (data) => {
    clearErrors();
    reset();
    setValue('customerName', data.customerName);
    setValue('customerEmail', data.customerEmail);
    setValue('customerMobile', data.customerMobile);
    setValue('inquiryType', data.inquiryType);
    setValue('inquiryMessage', data.inquiryMessage);
    setValue("noOfTravellers", data.noOfTravellers);
    setValue("visaService", data.visaServiceId);
    setValue("visaCountry", noErrorValueForSelect);
    if (data.journeyDate) {
      setValue("journeyDate", formatDateForDisplay(data.journeyDate));
    }
    inquiryNumberRef.current.value = data.inquiryNumber;
    visaTypeRef.current.value = data.visaType;
    requestDateRef.current.value = formatDateForDisplay(data.dateOfInquiry);
    if (isReRequest) {
      setValue('previousInquiryNumber', noErrorValueForSelect);
    }
  };

  const formatDateForDisplay = (date) => {
    return moment(date).format('DD-MMM-YYYY');
  }

  const clearForm = () => {
    reset();
    clearErrors();
    setSavedInquiryId('');
    setSelectedJourneyDate('');
    setSelectedInquiryNumber([]);
    setSelectedCountry([]);
    setVisaServices([]);
    setSelectedVisaService([]);
    setIsCreate(true);
    setIsReRequest(false);
  }

  const prepareMailData = () => {
    // if (fetchedMailData) {
    //
    // }
    const mailData = {};
    mailData.toMail = [fetchedMailData?.toEmail];
    mailData.ccMail = [fetchedMailData?.ccEmail];
    mailData.subject = fetchedMailData?.subject;
    mailData.body = fetchedMailData?.body;
    setMailData(mailData);
  }

  return (
    <>
      <div ref={inputFormRef} />

      <TourPageTitle
        activeMenu="Visa Service Inquiry Registration"
        motherMenu="Visa Service"
        pageContent="Visa Service Inquiry Registration"
      />

      <form
        className="form-valide"
        action="#"
        method="post"
        onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="mt-3 mb-4">
            <h1 className="fw-bold fs-32" style={{ color: buttonBgColorPrimary }}>
              Visa Service Inquiry Registration
            </h1>
          </div>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Visa Service Inquiry Info</h4>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-xl-8">
                    <div className="form-group mb-4 row d-flex align-items-center">
                      <div className="col-lg-12">
                        <p className="d-inline-block mb-0">
                          <input
                            type="radio"
                            checked={!isReRequest}
                            className="form-check-input align-top"
                            onClick={() => {
                              clearForm();
                              setIsCreate(true);
                              changeToReRequestType(0);
                            }}
                          />
                          <span className="px-2 fs-18 fw-bold" style={{ color: buttonBgColorPrimary }}>New Request</span>
                        </p>
                        <p className="d-inline-block mb-0 mx-3">
                          <input
                            type="radio"
                            checked={isReRequest}
                            className="form-check-input align-top"
                            onClick={() => {
                              clearForm();
                              setIsCreate(true);
                              changeToReRequestType(1);
                            }}
                          />
                          <span className="px-2 fs-18 fw-bold" style={{ color: buttonBgColorPrimary }}>Re-Request</span>
                        </p>
                      </div>
                    </div>

                    {isReRequest && (
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="packageId">
                          Previous Request ID
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <Select
                            ref={inquiryNumberSearchRef}
                            isClearable={true}
                            value={selectedInquiryNumber}
                            inputId="selectInputElement"
                            onChange={handleInquiryNumberChange}
                            options={
                              inquiryNumberDropdownList ? inquiryNumberDropdownList : []
                            }
                            placeholder="Search an Inquiry Number"
                            styles={customReactSelectStyles}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.previousInquiryNumber?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="inquiryNumber">
                        {isReRequest && ('New')} Request ID
                      </label>
                      <div className="col-lg-8">
                        <input
                          ref={inquiryNumberRef}
                          disabled
                          id="inquiryNumber"
                          name="inquiryNumber"
                          type="text"
                          className="form-control"
                          placeholder={dashedPlaceholder}
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="requestDate">
                        Request Date
                      </label>
                      <div className="col-lg-8">
                        <input
                          ref={requestDateRef}
                          disabled
                          id="requestDate"
                          name="requestDate"
                          type="text"
                          className="form-control"
                          value={formatDateForDisplay(new Date())}
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerName">
                        Customer Name
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Customer Name"
                          {...register('customerName')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.customerName?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerMobile">
                        Mobile Number
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Mobile Number"
                          {...register('customerMobile')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.customerMobile?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerEmail">
                        Email Address
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Email Address"
                          {...register('customerEmail')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.customerEmail?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="packageId">
                        Destination Country
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <Select
                          ref={countrySearchRef}
                          isClearable={true}
                          value={selectedCountry}
                          inputId="selectInputElement"
                          onChange={handleCountryChange}
                          options={
                            countryList ? countryList : []
                          }
                          placeholder="Search a Country"
                          styles={customReactSelectStyles}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.visaCountry?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="packageId">
                        Visa Service
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <Select
                          ref={visaServiceSearchRef}
                          isClearable={true}
                          value={selectedVisaService}
                          inputId="selectInputElement"
                          onChange={handleVisaServiceChange}
                          options={
                            visaServices ? visaServices : []
                          }
                          placeholder="Search a Visa Service"
                          styles={customReactSelectStyles}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.visaService?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="visaType">
                        Visa Type
                      </label>
                      <div className="col-lg-8">
                        <input
                          ref={visaTypeRef}
                          disabled
                          id="visaType"
                          name="visaType"
                          type="text"
                          className="form-control"
                          placeholder={dashedPlaceholder}
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="journeyDate">
                        Preferred Journey Date
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <div className="position-relative">
                          <Controller
                            control={control}
                            name="journeyDate"
                            render={({ field, fieldState: { error } }) => (
                              <DatePicker
                                {...field}
                                autoComplete="off"
                                isClearable={false}
                                showPopperArrow={false}
                                selected={selectedJourneyDate}
                                minDate={new Date()}
                                onChange={(date) => {
                                  clearErrors('journeyDate');
                                  setValue('journeyDate', date);
                                  setSelectedJourneyDate(date);
                                }}
                                wrapperClassName="d-block"
                                className="form-control"
                                placeholderText="Select Date"
                                dateFormat="dd-MMM-yyyy"
                              />
                            )}
                          />
                          <span className=' position-absolute' style={{ top: '50%', transform: 'translateY(-50%)', right: '15px', color: '#c1c1c1' }}>
                            <i
                              className="fa-solid fa-calendar-days "
                              style={{ color: '#c1c1c1' }}
                            ></i>
                          </span>
                        </div>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.journeyDate?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="noOfTravellers">
                        Number of Travelers
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <input
                          type="number"
                          className="form-control"
                          placeholder="Enter No of Travellers"
                          {...register('noOfTravellers')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.noOfTravellers?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label">
                        Remarks
                      </label>

                      <div className="col-lg-8">
                        <textarea
                          rows="3"
                          className="form-control"
                          placeholder="Enter Remarks"
                          {...register('inquiryMessage')}
                        ></textarea>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.inquiryMessage?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 mb-5">
          <div className="row">
            <div className="form-group">
              <div className="col-lg-12 p-0 text-end">
                <button
                  type="submit"
                  className="btn btn-lg me-4 py-4"
                  style={{ backgroundColor: buttonBgColorPrimary, color: '#fff' }}>
                  {isCreate ? 'Save Inquiry' : 'Update Inquiry'}
                </button>
                <button
                  type="reset"
                  className="btn btn-lg me-4 py-4"
                  style={{
                    backgroundColor: '#fff',
                    border: `1px solid ${buttonBgColorPrimary}`
                  }}
                  onClick={() => {
                    clearForm();
                    setSelectedJourneyDate(null);
                    setIsCreate(true);
                  }}>
                  Reset
                </button>
                <button
                  type="button"
                  className={`btn btn-lg py-4 ${isCreate ? 'disabled' : ''}`}
                  style={{ backgroundColor: '#9568FF', color: '#fff' }}
                  onClick={() => {
                    prepareMailData();
                    setShowMailModal(true);
                  }}>
                  Send Mail
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>

      <VisaInquiryCreateMailModal
        mailData={mailData}
        showModal={showMailModal}
        setShowModal={setShowMailModal}
      />
    </>
  );
};


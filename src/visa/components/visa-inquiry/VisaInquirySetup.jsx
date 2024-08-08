import moment from 'moment';
import React, { useRef, useState } from 'react';
import Select from 'react-select';
import * as yup from 'yup';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import CustomDatePicker from '../../../shared/hook-form-components/CustomDatePicker';
import useHookForm from '../../../shared/hooks/useHookForm';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from './../../../shared/api/Mutations';
import PageTitle from './../../../shared/components/Pagetitle';
import VisaInquiryCreateMailModal from './VisaInquiryCreateMailModal';

export const VisaInquirySetup = () => {
  // * init data
  const [initialFormValues, setInitialFormValues] = useState({
    requestDate: moment(new Date()).format('YYYY-MM-DDTHH:mm:ss'),
    customerName: '',
    customerMobile: '',
    customerEmail: '',
    journeyDate: '',
    noOfTravellers: '',
    inquiryMessage: '',
    isReRequest: false
  });

  // * states
  const inputFormRef = useRef(null);
  const inquiryNumberSearchRef = useRef(null);
  const inquiryNumberRef = useRef(null);
  const countrySearchRef = useRef(null);
  const visaServiceSearchRef = useRef(null);
  const visaTypeRef = useRef(null);
  const [isCreate, setIsCreate] = useState(true);
  const [isReRequest, setIsReRequest] = useState(false);
  const [savedInquiryId, setSavedInquiryId] = useState(null);
  const [selectedInquiryNumber, setSelectedInquiryNumber] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState([]);
  const [selectedVisaService, setSelectedVisaService] = useState([]);
  const [visaServices, setVisaServices] = useState([]);
  const [visaServiceId, setVisaServiceId] = useState('');
  const [showMailModal, setShowMailModal] = useState(false);
  const [mailData, setMailData] = useState({});
  const [updatedData, setUpdatedData] = useState({
    selectedCountry,
    selectedVisaService
  });

  // *
  const dashedPlaceholder = '---------------';
  const noErrorValueForSelect = '_';
  const mobileNumberPattern = /^[0-9\-\+\(\)\s]{9,15}$/gm;
  const emailAddressPattern =
    /^[a-zA-Z0-9_.]{1,40}@[a-zA-Z0-9_.]{1,20}(\.[a-zA-Z0-9]{1,10})+$/;
  const primaryColor = '#362465';

  const customReactSelectStyles = {
    control: (defaultStyles) => ({
      ...defaultStyles,
      padding: '0 !important',
      fontSize: '1rem',
      fontWeight: '400',
      lineHeight: '1.5',
      color: '#212529',
      backgroundColor: '#fff',
      border: '1px solid var(--primary) !important',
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
        .min(3, 'Customer name cannot be less than 3 characters')
        .max(100, 'Customer name cannot exceed 100 characters'),
      customerEmail: yup
        .string()
        .trim()
        .required('Email is required')
        .matches(emailAddressPattern, 'Must be a valid email address')
        .max(100, 'Email address cannot exceed 100 characters'),
      customerMobile: yup
        .string()
        .trim()
        .required('Mobile number is required')
        .matches(mobileNumberPattern, 'Enter a valid Mobile Number'),
      requestDate: yup.string().required('Request Date is required'),
      journeyDate: yup
        .string()
        .required('Journey Date is required')
        .test(
          'is-greater',
          'Journey Date cannot be earlier than Request Date',
          function (value) {
            const { requestDate } = this.parent;
            return (
              !requestDate || !value || new Date(value) >= new Date(requestDate)
            );
          }
        ),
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
      visaCountry: yup.string().trim().required('Visa country is required'),
      visaService: yup.string().trim().required('Visa service is required'),
      previousInquiryNumber: yup
        .string()
        .trim()
        .nullable()
        .when('isReRequest', {
          is: true,
          then: () =>
            yup.string().trim().required('Previous Request ID is required')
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
  } = useHookForm({
    defaultValues: initialFormValues,
    schema: viSchema
  });

  const { data: inquiryNumbers, refetch: refetchInquiryNumbers } = useGetQuery(
    ['inquiry_number_search'],
    `/visaInquiries/inquiryNumbers`
  );

  const inquiryNumberDropdownList = inquiryNumbers?.map((item) => ({
    label: item.inquiryNumber,
    value: item
  }));

  const { data: countries } = useGetQuery(
    ['visa_countries_search'],
    `/visaInquiries/visaServices`
  );

  const countryList = [];
  if (countries !== null && typeof countries === 'object') {
    for (const [key, value] of Object.entries(countries)) {
      countryList.push({
        label: key,
        value: value
      });
    }
  }

  const { data: fetchedMailData, refetch: refetchMailData } = useGetQuery(
    [`mail_data ${savedInquiryId}`],
    `/email/getEmailData?id=${savedInquiryId}&area=VISA_INQUIRY_SUBMITTED`,
    {
      enabled: !!savedInquiryId,
      onSuccess: (data) => {
        setMailData(data);
      }
    }
  );
  const { mutate: viCreateMutate } = usePostMutation(`/visaInquiries`, {
    onSuccess: (response) => {
      setInitialFormValues(response?.data);
      setIsCreate(false);
      setSavedInquiryId(response.data.id);
      refetchInquiryNumbers();
      // refetchMailData();
    }
  });

  const { mutate: viUpdateMutate } = usePutMutation(
    `/visaInquiries/${savedInquiryId}`,
    {
      onSuccess: (response) => {
        // setFormValues(response.data);
        setInitialFormValues(response?.data);
        setSavedInquiryId(response?.data?.id);
        refetchInquiryNumbers();
        refetchMailData();
      }
    }
  );

  const onSubmit = (data) => {
    delete data.visaCountry;
    delete data.visaService;
    data.visaServiceId = visaServiceId;
    data.isReRequest = isReRequest;
    data.previousInquiryNumber = selectedInquiryNumber?.value?.inquiryNumber;
    data.journeyDate = moment.utc(data.journeyDate).local();

    setUpdatedData({ ...data, selectedCountry, selectedVisaService });

    if (isCreate) {
      viCreateMutate(data);
    } else {
      viUpdateMutate(data);
    }
  };

  console.log(updatedData);

  const handleInquiryNumberChange = (selectedItem) => {
    setSelectedInquiryNumber(selectedItem);
    const itemData = selectedItem?.value;
    setIsCreate(true);
    if (itemData) {
      clearErrors();
      setSavedInquiryId(itemData.inquiryId);
      setValue('previousInquiryNumber', noErrorValueForSelect);
      const inquiryCountry = countryList?.filter(
        (item) => item.label === itemData.visaCountryName
      );
      setSelectedCountry(inquiryCountry);
      const visaServices = inquiryCountry[0]?.value?.map((item) => ({
        label: item.visaServiceName,
        value: item
      }));
      setVisaServices(visaServices);
      const selectedVisaService = visaServices?.filter(
        (item) => item.value.visaServiceId === itemData.visaServiceId
      );
      setSelectedVisaService(selectedVisaService);
      setVisaServiceId(itemData.visaServiceId);
      setValue('customerName', itemData.customerName);
      setValue('customerEmail', itemData.customerEmail);
      setValue('customerMobile', itemData.customerMobile);
      setValue('noOfTravellers', itemData.noOfTravellers);
      setValue('inquiryMessage', itemData.inquiryMessage);
      setValue('visaCountry', noErrorValueForSelect);
      setValue('visaService', itemData.visaServiceId);
      setValue('requestDate', itemData.requestDate);
      setValue('journeyDate', itemData.journeyDate);
      inquiryNumberRef.current.value = dashedPlaceholder;
      visaTypeRef.current.value = itemData?.visaType ?? "";
    } else {
      clearForm();
      setValue('previousInquiryNumber', '');
      setError('previousInquiryNumber', {
        type: 'required',
        message: 'Previous Request ID is required'
      });
    }
  };

  const handleCountryChange = (selectedItem) => {
    if (selectedItem) {
      // clearErrors('visaCountry');
      setValue('visaCountry', noErrorValueForSelect);
      setSelectedCountry(selectedItem);
      const visaServices = selectedItem?.value?.map((item) => ({
        label: item.visaServiceName,
        value: item
      }));
      setVisaServices(visaServices);
      setSelectedVisaService([]);
      visaTypeRef.current.value = dashedPlaceholder;
    }
    // else {
    //   setValue('visaCountry', '');
    //   setValue('visaService', '');
    //   setSelectedCountry([]);
    //   setSelectedVisaService([]);
    //   setVisaServices([]);
    //   setVisaServiceId('');
    //   visaTypeRef.current.value = dashedPlaceholder;
    //   setError('visaCountry', {
    //     type: 'required',
    //     message: 'Visa country is required'
    //   });
    //   setError('visaService', {
    //     type: 'required',
    //     message: 'Visa service is required'
    //   });
    // }
  };

  const handleVisaServiceChange = (selectedItem) => {
    if (selectedItem) {
      // clearErrors('visaService');
      setSelectedVisaService(selectedItem);
      setValue('visaService', selectedItem?.value?.visaServiceId);
      setVisaServiceId(selectedItem?.value?.visaServiceId);
      visaTypeRef.current.value = selectedItem?.value?.visaType ?? "";
    } else {
      setValue('visaService', '');
      setSelectedVisaService([]);
      setVisaServiceId('');
      visaTypeRef.current.value = dashedPlaceholder;
      setError('visaService', {
        type: 'required',
        message: 'Visa service is required'
      });
    }
  };

  const setFormValues = (data) => {
    console.log({ data });
    // clearErrors();
    // reset();
    setValue('customerName', data.customerName);
    setValue('customerEmail', data.customerEmail);
    setValue('customerMobile', data.customerMobile);
    setValue('inquiryMessage', data.inquiryMessage);
    setValue('noOfTravellers', data.noOfTravellers);
    setValue('visaService', data.visaServiceId);
    setValue('visaCountry', noErrorValueForSelect);
    setValue('requestDate', data.requestDate);
    setValue('journeyDate', data.journeyDate);
    inquiryNumberRef.current.value = data?.inquiryNumber ?? null;
    visaTypeRef.current.value = data?.visaType ?? null;
    if (isReRequest) {
      setValue('previousInquiryNumber', noErrorValueForSelect);
    }

    if (data?.selectedCountry) {
      handleCountryChange(data?.selectedCountry);
    }
    if (data?.selectedVisaService) {
      handleVisaServiceChange(data?.selectedVisaService);
    }
  };

  const handleResetForm = () => {
    setFormValues(updatedData || initialFormValues);
  };

  const clearForm = () => {
    reset();
    clearErrors();
    // setSavedInquiryId('');

    setSelectedInquiryNumber([]);
    setSelectedCountry([]);
    setVisaServices([]);
    setSelectedVisaService([]);
    setIsCreate(true);
    setIsReRequest(false);
  };

  return (
    <>
      <div ref={inputFormRef} />

      <PageTitle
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
          <div className="col">
            <div className="card">
              <AppCardHeader title="Visa Service Inquiry Registration" />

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
                          <span
                            className="px-2 fs-18 fw-bold"
                            style={{ color: primaryColor }}>
                            New Request
                          </span>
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
                          <span
                            className="px-2 fs-18 fw-bold"
                            style={{ color: primaryColor }}>
                            Re-Request
                          </span>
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
                              inquiryNumberDropdownList
                                ? inquiryNumberDropdownList
                                : []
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
                        {isReRequest && 'New'} Request ID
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
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <div className="position-relative">
                          <CustomDatePicker
                            hideLabel
                            control={control}
                            name="requestDate"
                            isRequired
                            dateOnly
                            max={new Date()}
                          />
                        </div>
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
                          options={countryList ? countryList : []}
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
                          options={visaServices ? visaServices : []}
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
                          <CustomDatePicker
                            hideLabel
                            control={control}
                            name="journeyDate"
                            isRequired
                            dateOnly
                            min={new Date()}
                          />
                        </div>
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
                          min={1}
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
                      <label className="col-lg-4 col-form-label">Remarks</label>

                      <div className="col-lg-8">
                        <textarea
                          rows="3"
                          className="form-control"
                          placeholder="Enter Remarks"
                          {...register('inquiryMessage')}></textarea>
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
                <button type="submit" className="btn btn-secondary me-3">
                  {isCreate ? 'Save' : 'Update'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary me-3"
                  onClick={handleResetForm}>
                  Reset
                </button>
                <button
                  type="button"
                  className={`btn btn-primary ${isCreate ? 'disabled' : ''}`}
                  onClick={() => {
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

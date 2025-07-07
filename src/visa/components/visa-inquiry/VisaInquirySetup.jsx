import moment from 'moment';
import React, { useMemo, useRef, useState } from 'react';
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
import {
  CustomInput,
  CustomSubmit
} from '../../../shared/hook-form-components';
import FormLabel from '../../../shared/components/FormLabel';
import { trimObjectValues } from '../../../utilities/trimObjectValues';

const dashedPlaceholder = '---------------';
const noErrorValueForSelect = '_';
const mobileNumberPattern = /^(\+[0-9()]{8,14}|[0-9()]{9,15})$/;
const emailAddressPattern =
  /^[a-zA-Z0-9_.]{2,40}@[a-zA-Z0-9_.]{1,20}(\.[a-zA-Z0-9]{1,10})+$/;
const englishNamePattern = /^[a-zA-Z\s.'-]+$/;

// * Schema
const viSchema = yup
  .object({
    customerName: yup
      .string()
      .trim()
      .required('Name is required')
      .matches(englishNamePattern, 'Name must contain only English characters')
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
      .matches(mobileNumberPattern, 'Enter a valid mobile number'),
    requestDate: yup.string().required('Request date is required'),
    journeyDate: yup
      .string()
      .required('Journey date is required')
      .test(
        'is-valid',
        'Journey date cannot be earlier than request date',
        function (value) {
          const { requestDate } = this.parent;
          if (!requestDate || !value) return true;
          const journey = new Date(value).setHours(0, 0, 0, 0);
          const request = new Date(requestDate).setHours(0, 0, 0, 0);
          return journey >= request;
        }
      ),
    noOfTravellers: yup
      .number()
      .required('Number of travellers is required')
      .typeError('Must be a number')
      .min(1, 'Number of travellers must be greater than 0')
      .max(999, 'Number of travellers cannot exceed 999'),
    inquiryMessage: yup
      .string()
      .trim()
      .max(1000, 'Remarks cannot exceed 1000 characters'),
    visaCountry: yup.string().trim().required('Visa country is required'),
    visaServiceId: yup.string().trim().required('Visa service is required'),
    previousInquiryNumber: yup
      .string()
      .trim()
      .nullable()
      .when('isReRequest', {
        is: true,
        then: () =>
          yup.string().trim().required('Previous request ID is required')
      })
  })
  .required();

export const VisaInquirySetup = () => {
  // * Refs
  const inputFormRef = useRef(null);
  const inquiryNumberSearchRef = useRef(null);
  const inquiryNumberRef = useRef(null);
  const countrySearchRef = useRef(null);
  const visaServiceSearchRef = useRef(null);
  // * states
  const [isCreate, setIsCreate] = useState(true);
  const [isReRequest, setIsReRequest] = useState(false);
  const [savedInquiryId, setSavedInquiryId] = useState(null);
  const [selectedInquiryNumber, setSelectedInquiryNumber] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedVisaService, setSelectedVisaService] = useState(null);
  const [visaServices, setVisaServices] = useState([]);
  const [visaServiceId, setVisaServiceId] = useState('');
  const [showMailModal, setShowMailModal] = useState(false);
  const [mailData, setMailData] = useState({});
  const [updatedData, setUpdatedData] = useState(null);

  // * init data
  const [initialFormValues, setInitialFormValues] = useState({
    requestDate: moment(new Date()).format('YYYY-MM-DDTHH:mm:ss'),
    customerName: '',
    customerMobile: '',
    customerEmail: '',
    journeyDate: '',
    noOfTravellers: '',
    inquiryMessage: '',
    isReRequest: false,
    selectedCountry: null,
    selectedVisaService: null
  });

  const customReactSelectStyles = useMemo(
    () => ({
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
    }),
    []
  );

  const {
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    control,
    reset,
    formState: { errors }
  } = useHookForm({
    defaultValues: initialFormValues,
    schema: viSchema
  });

  const changeToReRequestType = (type) => {
    reset();
    countrySearchRef.current.setValue(null);
    clearErrors();
    if (type === 1) {
      setIsReRequest(true);
      setValue('isReRequest', true);
    } else {
      setIsReRequest(false);
      setValue('isReRequest', false);
    }
  };

  const { data: inquiryNumbers, refetch: refetchInquiryNumbers } = useGetQuery(
    ['inquiry_number_search'],
    `/visaInquiries/inquiryNumbers`,
    {
      select: (res) =>
        res?.map((item) => ({
          label: item.inquiryNumber,
          value: item
        }))
    }
  );

  const { data: countries } = useGetQuery(
    ['visa_countries_search'],
    `/visaInquiries/visaServices`,
    {
      select: (res) =>
        Object.entries(res)?.map((i) => ({ label: i?.[0], value: i?.[1] }))
    }
  );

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
  const { mutate: viCreateMutate, isLoading: viCreateLoading } =
    usePostMutation(`/visaInquiries`, {
      onSuccess: (response) => {
        inquiryNumberRef.current.value = response?.data?.inquiryNumber ?? null;
        // setFormValues(response.data);
        setIsCreate(false);
        setSavedInquiryId(response.data.id);
        refetchInquiryNumbers();
        setUpdatedData({
          ...response?.data,
          selectedCountry: selectedCountry,
          selectedVisaService: selectedVisaService
        });
        // refetchMailData();
      }
    });

  const { mutate: viUpdateMutate, isLoading: viUpdateLoading } = usePutMutation(
    `/visaInquiries/${savedInquiryId}`,
    {
      onSuccess: (response) => {
        inquiryNumberRef.current.value = response?.data?.inquiryNumber ?? null;
        // setFormValues(response.data);
        setSavedInquiryId(response.data.id);
        refetchInquiryNumbers();
        refetchMailData();
        setUpdatedData({
          ...response?.data,
          selectedCountry: selectedCountry,
          selectedVisaService: selectedVisaService
        });
      }
    }
  );

  const setFormValues = (data) => {
    clearErrors();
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

    if (isReRequest) {
      setValue('previousInquiryNumber', noErrorValueForSelect);
    }

    if (data?.selectedCountry) {
      handleCountryReset(data?.selectedCountry);
    } else {
      setSelectedCountry(null);
    }
    if (data?.selectedVisaService) {
      handleVisaServiceChange(data?.selectedVisaService);
      setValue('visaType', data.visaType);
    } else {
      setSelectedVisaService(null);
      setValue('visaType', dashedPlaceholder);
      setValue('visaServiceId', null);
      setValue('visaCountry', null);
      setVisaServices([]);
    }
  };

  const onSubmit = (data) => {
    // trim all string values before processing
    const trimmedData = trimObjectValues(data);

    trimmedData.isReRequest = isReRequest;
    trimmedData.previousInquiryNumber =
      selectedInquiryNumber?.value?.inquiryNumber;
    trimmedData.journeyDate = moment(trimmedData.journeyDate).format(
      'YYYY-MM-DDTHH:mm:ss'
    );
    trimmedData.requestDate = moment(trimmedData.requestDate).format(
      'YYYY-MM-DDTHH:mm:ss'
    );

    const {
      selectedCountry,
      selectedVisaService,
      visaService,
      visaCountry,
      visaType,
      ...rest
    } = trimmedData;

    if (isCreate) {
      viCreateMutate(rest);
    } else {
      viUpdateMutate(rest);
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
      const inquiryCountry = countries?.filter(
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
      setValue('visaServiceId', itemData.visaServiceId);
      setValue('requestDate', itemData.requestDate);
      setValue('journeyDate', itemData.journeyDate);
      inquiryNumberRef.current.value = dashedPlaceholder;
      setValue('visaType', itemData?.visaType);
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
    setValue('visaServiceId', null);
    setError('visaServiceId', {
      type: 'required',
      message: 'Visa service is required'
    });

    if (selectedItem) {
      clearErrors('visaCountry');
      setValue('visaCountry', noErrorValueForSelect);
      setSelectedCountry(selectedItem);
      const visaServices = selectedItem?.value?.map((item) => ({
        label: item.visaServiceName,
        value: item
      }));
      setVisaServices(visaServices);
      setSelectedVisaService([]);
      setValue('visaType', dashedPlaceholder);
    } else {
      setValue('visaServiceId', null);
      setValue('visaCountry', null);
      setSelectedCountry(null);
      setValue('visaType', dashedPlaceholder);
      setSelectedVisaService([]);
      setVisaServices([]);
      setError('visaCountry', {
        type: 'required',
        message: 'Visa country is required'
      });
    }
  };

  const handleCountryReset = (selectedItem) => {
    if (selectedItem) {
      setSelectedCountry(selectedItem);
      const visaServices = selectedItem?.value?.map((item) => ({
        label: item.visaServiceName,
        value: item
      }));
      setVisaServices(visaServices);
    } else {
      setSelectedCountry(null);
    }
  };

  const handleVisaServiceChange = (selectedItem) => {
    if (selectedItem) {
      clearErrors('visaServiceId');
      setSelectedVisaService(selectedItem);
      setValue(
        'visaServiceId',
        Array.isArray(selectedItem)
          ? selectedItem[0]?.value?.visaServiceId
          : selectedItem?.value?.visaServiceId
      );
      setValue('visaType', selectedItem?.value?.visaType ?? '');
    } else {
      setValue('visaServiceId', '');
      setSelectedVisaService(null);
      setValue('visaType', dashedPlaceholder);
      setError('visaServiceId', {
        type: 'required',
        message: 'Visa service is required'
      });
    }
  };

  const handleResetForm = () => {
    setFormValues(updatedData ? updatedData : initialFormValues);
  };

  const clearForm = () => {
    clearErrors();
    setSelectedInquiryNumber([]);
    setVisaServices([]);
    setIsCreate(true);
    setIsReRequest(false);
    // reset();
    // setSavedInquiryId('');
    // setSelectedVisaService([]);
    // setSelectedCountry([]);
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
                              setIsCreate(true);
                              changeToReRequestType(0);
                              inquiryNumberRef.current.value = null;
                            }}
                          />
                          <span
                            className="px-2 fs-18 fw-bold"
                            style={{ color: 'var(--primary)' }}>
                            New Request
                          </span>
                        </p>
                        <p className="d-inline-block mb-0 mx-3">
                          <input
                            type="radio"
                            checked={isReRequest}
                            className="form-check-input align-top"
                            onClick={() => {
                              setIsCreate(true);
                              changeToReRequestType(1);
                              inquiryNumberRef.current.value = null;
                            }}
                          />
                          <span
                            className="px-2 fs-18 fw-bold"
                            style={{ color: 'var(--primary)' }}>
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
                              inquiryNumbers?.length ? inquiryNumbers : []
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

                    <div className="form-group mb-1 row">
                      <div className="col-lg-4 col-form-label">
                        <FormLabel
                          id="requestDate"
                          xl
                          title="Request Date"
                          required
                        />
                      </div>
                      <div className="col-lg-8">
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

                    <div className="form-group mb-1 row">
                      <div className="col-lg-4 col-form-label">
                        <FormLabel
                          id="customerName"
                          xl
                          title="Customer Name"
                          required
                        />
                      </div>
                      <div className="col-lg-8">
                        <CustomInput
                          hideLabel
                          fieldCls={'col-lg-12'}
                          control={control}
                          name="customerName"
                          placeholder="Enter Customer Name"
                          type="text"
                        />
                      </div>
                    </div>

                    <div className="form-group mb-1 row">
                      <div className="col-lg-4 col-form-label">
                        <FormLabel
                          id="customerMobile"
                          xl
                          title="Mobile Number"
                          required
                        />
                      </div>
                      <div className="col-lg-8">
                        <CustomInput
                          hideLabel
                          fieldCls={'col-lg-12'}
                          control={control}
                          name="customerMobile"
                          placeholder="Enter Mobile Number"
                          type="text"
                        />
                      </div>
                    </div>

                    <div className="form-group mb-1 row">
                      <div className="col-lg-4 col-form-label">
                        <FormLabel
                          id="customerEmail"
                          required
                          xl
                          title="Email Address"
                        />
                      </div>

                      <div className="col-lg-8">
                        <CustomInput
                          hideLabel
                          fieldCls={'col-lg-12'}
                          control={control}
                          name="customerEmail"
                          placeholder="Enter Email Address"
                          type="text"
                        />
                      </div>
                    </div>

                    <div className="form-group mb-1 row">
                      <div className="col-lg-4 col-form-label">
                        <FormLabel
                          id="visaCountry"
                          required
                          xl
                          title="Destination Country"
                        />
                      </div>

                      <div className="col-lg-8">
                        <Select
                          ref={countrySearchRef}
                          isClearable={true}
                          value={selectedCountry}
                          inputId="selectInputElement"
                          onChange={handleCountryChange}
                          options={countries?.length ? countries : []}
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

                    <div className="form-group mb-1 row">
                      <div className="col-lg-4 col-form-label">
                        <FormLabel
                          id="visaService"
                          required
                          xl
                          title="Visa Service"
                        />
                      </div>

                      <div className="col-lg-8">
                        <Select
                          ref={visaServiceSearchRef}
                          isClearable={true}
                          value={selectedVisaService}
                          inputId="selectInputElement"
                          onChange={handleVisaServiceChange}
                          options={visaServices?.length ? visaServices : []}
                          placeholder="Search a Visa Service"
                          styles={customReactSelectStyles}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.visaServiceId?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-4">
                        <FormLabel
                          id="visaType"
                          required
                          xl
                          title="  Visa Type"
                        />
                      </div>
                      <div className="col-lg-8">
                        <CustomInput
                          control={control}
                          name="visaType"
                          type="text"
                          hideLabel
                          placeholder={dashedPlaceholder}
                          conditions={{ disabled: true }}
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-4">
                        <FormLabel
                          id="journeyDate"
                          required
                          xl
                          title="Preferred Journey Date"
                        />
                      </div>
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
                      <div className="col-lg-4">
                        <FormLabel
                          id="noOfTravellers"
                          required
                          xl
                          title="Number of Travelers"
                        />
                      </div>
                      <div className="col-lg-8">
                        <CustomInput
                          control={control}
                          name="noOfTravellers"
                          hideLabel
                          placeholder="Enter No of Travellers"
                          type="number"
                          isNumberLeftAlign
                          conditions={{ min: 1 }}
                        />
                      </div>
                    </div>

                    <div className=" mb-3 row">
                      <div className="col-lg-4">
                        <FormLabel id="inquiryMessage" xl title="Remarks" />
                      </div>

                      <div className="col-lg-8">
                        <CustomInput
                          control={control}
                          name="inquiryMessage"
                          isMultiline
                          hideLabel
                          placeholder="Enter Remarks"
                        />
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
              <div className="col-lg-12 p-0 d-flex justify-content-end gap-1">
                <CustomSubmit
                  onReset={() => {
                    handleResetForm();

                    // setIsCreate(true);
                  }}
                  isUpdateMood={!isCreate}
                  isCancelButton={false}
                  isLoading={viUpdateLoading || viCreateLoading}
                />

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


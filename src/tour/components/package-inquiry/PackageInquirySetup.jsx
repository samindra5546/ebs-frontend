import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import React, { Fragment, useRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';
import * as yup from 'yup';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import TourPageTitle from '../common/TourPageTitle';

export const PackageInquirySetup = () => {
  const inputFormRef = useRef(null);
  const selectRef = useRef(null);
  const inquiryNumberRef = useRef(null);
  const [isTourSpecificInquiry, setIsTourSpecificInquiry] = useState(true);
  const [savedInquiryId, setSavedInquiryId] = useState('');
  const [packageId, setPackageId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [isCreate, setIsCreate] = useState(true);
  const [inquiryType, setInquiryType] = useState('2');
  const [selectedDropdownPackage, setSelectedDropdownPackage] = useState([]);
  const [selectedJourneyDate, setSelectedJourneyDate] = useState('');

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

  const updateInquiryType = (type) => {
    setInquiryType(type);
    setValue('inquiryType', type);
  };

  const piSchema = yup
    .object({
      customerName: yup
        .string()
        .trim()
        .required('Name is required')
        .max(100, 'Maximum customer name length can be 100 characters'),
      customerEmail: yup
        .string()
        .trim()
        .nullable()
        .email('Must be a valid email address')
        .max(100, 'Maximum email length can be 100 characters'),
      customerMobile: yup
        .string()
        .trim()
        .required('Mobile number is required')
        .min(11, 'Minimum phone number length can be 11 characters')
        .max(15, 'Maximum phone number length can be 15 characters'),
      customerNeed: yup.string().trim().nullable(),
      isHajjUmrah: yup.boolean(),
      journeyDate: yup.string().required('Date is required'),
      inquiryType: yup.string().trim(),
      packageId: yup
        .string()
        .trim()
        .nullable()
        .when('inquiryType', {
          is: '2',
          then: () => yup.string().required('Package is required')
        }),
      locationId: yup
        .string()
        .trim()
        .nullable()
        .when('inquiryType', {
          is: '2',
          then: () => yup.string().required('Location is required')
        }),
      journeySource: yup
        .string()
        .trim()
        .nullable()
        .max(
          100,
          'Maximum journey start location name length can be 100 characters'
        ),
      journeyDestination: yup
        .string()
        .trim()
        .nullable()
        .when('inquiryType', {
          is: '1',
          then: () =>
            yup
              .string()
              .trim()
              .required('Location is required')
              .max(100, 'Maximum location name length can be 100 characters')
        })
    })
    .required();

  const initialFormValues = {
    inquiryType: '2',
    customerName: '',
    customerEmail: '',
    customerMobile: '',
    customerNeed: '',
    isHajjUmrah: false,
    journeySource: '',
    journeyDestination: '',
    journeyDate: null,
    packageId: null,
    locationId: null
  };

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(piSchema),
    defaultValues: initialFormValues
  });

  const { mutate: piCreateMutation } = useTourPost(`/packageInquiries`, {
    onSuccess: (response) => {
      setFormValues(response.data);
      setIsCreate(false);
      setSavedInquiryId(response.data.id);
    }
  });

  const { mutate: piUpdateMutate } = useTourPut(
    `/packageInquiries/${savedInquiryId}`,
    {
      onSuccess: (response) => {
        setFormValues(response.data);
        setIsCreate(false);
      }
    }
  );

  const onSubmit = (data) => {
    if (inquiryType === '2') {
      data.locationId = locationId;
      data.packageId = packageId;
      data.journeyDestination = null;
    } else {
      data.locationId = null;
      data.packageId = null;
      data.isHajjUmrah = false;
    }
    data.journeyDate = moment(data.journeyDate).format(
      'YYYY-MM-DDTHH:mm:ss.SSS'
    );
    if (isCreate) {
      piCreateMutation(data);
    } else {
      piUpdateMutate(data);
    }
  };

  const { data: packageList } = useTourQuery(
    ['package_search_list'],
    `/tourPackages/packagesForInquiry`
  );

  const packageDropdownList = packageList?.map((item) => ({
    label: item.packageNameCode,
    value: item
  }));

  const handleDropdownChange = (selectedPackage) => {
    const selectedPackageItem = selectedPackage?.value;
    setLocationId(selectedPackageItem?.locationId);
    setPackageId(selectedPackageItem?.packageId);
    setValue('packageId', selectedPackageItem?.packageNameCode);
    setValue('locationId', selectedPackageItem?.locationName);
    clearErrors(['packageId', 'locationId']);
    setSelectedDropdownPackage(selectedPackage);
  };

  const setFormValues = (data) => {
    clearErrors();
    setValue('customerName', data.customerName);
    setValue('customerEmail', data.customerEmail);
    setValue('customerMobile', data.customerMobile);
    setValue('inquiryType', data.inquiryType);
    setValue('isHajjUmrah', data.isHajjUmrah);
    setValue('customerNeed', data.customerNeed);
    setValue('journeySource', data.journeySource);
    setValue('journeyDestination', data.journeyDestination);
    if (data.journeyDate) {
      setValue('journeyDate', moment(data.journeyDate).format('DD-MMM-YYYY'));
    }
    setValue('locationId', data.locationName);
    setValue('packageId', data.packageName);
    inquiryNumberRef.current.value = data.inquiryNumber;
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />

      <TourPageTitle
        activeMenu="Package Inquiry"
        motherMenu="Package"
        pageContent="Package Inquiry"
      />

      <form
        className="form-valide"
        action="#"
        method="post"
        onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="mt-2 mb-4">
            <h1 className="fw-bold fs-32" style={{ color: '#362465' }}>
              Package Inquiry
            </h1>
          </div>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Customer Information</h4>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-xl-8">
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

                    <div className="form-group mb-3 row d-flex align-items-center">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="inquiryType">
                        Inquiry Type
                      </label>
                      <div className="col-lg-8">
                        <p className="d-inline-block mb-0">
                          <input
                            type="radio"
                            checked={inquiryType === '2'}
                            className="form-check-input align-top"
                            onClick={() => {
                              updateInquiryType('2');
                              setIsTourSpecificInquiry(true);
                            }}
                          />
                          <span className="px-2">Tour Package</span>
                        </p>
                        <p className="d-inline-block mb-0 mx-3">
                          <input
                            type="radio"
                            disabled={watch("isHajjUmrah") === true}
                            className="form-check-input align-top"
                            checked={inquiryType === '1'}
                            onClick={() => {
                              updateInquiryType('1');
                              setIsTourSpecificInquiry(false);
                            }}
                          />
                          <span className="px-2">Custom Inquiry</span>
                        </p>
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="isHajjUmrah">
                        Hajj/Umrah
                      </label>
                      <div className="col-lg-8">
                        <input
                          defaultChecked={false}
                          className="form-check-input align-bottom"
                          role="switch"
                          type="checkbox"
                          {...register('isHajjUmrah', {
                            onChange: (e) => {
                              if (watch("isHajjUmrah") === true) {
                                updateInquiryType('2');
                                setIsTourSpecificInquiry(true);
                              }
                              // setSelectedDropdownPackage([])
                            }
                          })}
                        />
                        <span className="px-3">Yes</span>
                      </div>
                    </div>

                    {/*{isTourSpecificInquiry && (*/}
                    {/*  <div className="form-group mb-3 row">*/}
                    {/*    <label*/}
                    {/*      className="col-lg-4 col-form-label"*/}
                    {/*      htmlFor="isHajjUmrah">*/}
                    {/*      Hajj/Umrah*/}
                    {/*    </label>*/}
                    {/*    <div className="col-lg-8">*/}
                    {/*      <input*/}
                    {/*        defaultChecked={false}*/}
                    {/*        className="form-check-input align-bottom"*/}
                    {/*        role="switch"*/}
                    {/*        type="checkbox"*/}
                    {/*        {...register('isHajjUmrah', {*/}
                    {/*          onChange: (e) => {*/}
                    {/*            setSelectedDropdownPackage([])*/}
                    {/*          }*/}
                    {/*        })}*/}
                    {/*      />*/}
                    {/*      <span className="px-3">Yes</span>*/}
                    {/*    </div>*/}
                    {/*  </div>*/}
                    {/*)}*/}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {isTourSpecificInquiry ? 'Tour Package' : 'Customize Package'}
                </h4>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-xl-8">
                    {isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="packageId">
                          Package Name/Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <Select
                            ref={selectRef}
                            value={selectedDropdownPackage}
                            inputId="selectInputElement"
                            onChange={handleDropdownChange}
                            options={
                              packageDropdownList ? packageDropdownList : []
                            }
                            filterOption={option => {
                              if (watch("isHajjUmrah")) {
                                return option?.value?.isHajjUmrah === true
                              }
                              return option?.value?.isHajjUmrah === false
                            }}
                            placeholder="Search a package"
                            styles={customReactSelectStyles}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.packageId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="inquiryNumber">
                        Inquiry ID
                      </label>
                      <div className="col-lg-8">
                        <input
                          ref={inquiryNumberRef}
                          disabled
                          id="inquiryNumber"
                          name="inquiryNumber"
                          type="text"
                          className="form-control"
                          placeholder="---------------"
                        />
                      </div>
                    </div>

                    {isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="locationId">
                          Location
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Write tour location"
                            {...register('locationId')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.locationId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="journeyDate">
                        When you want to go
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <div className='position-relative'>
                          <Controller
                            control={control}
                            name="journeyDate"
                            render={({ field, fieldState: { error } }) => (
                              <DatePicker
                                {...field}
                                isClearable={false}
                                showPopperArrow={false}
                                selected={selectedJourneyDate}
                                minDate={new Date()}
                                onChange={(date) => {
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
                          <img src='/src/images/svg/calenderLogo.svg' alt='Calender logo' width={16} height={16} className='position-absolute'
                            style={{ top: "calc(50% - 8px)", right: "10px" }} />
                        </div>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.journeyDate?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {!isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="journeySource">
                          Where you leaving from
                        </label>
                        <div className="col-lg-8">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Write customer location"
                            {...register('journeySource')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.journeySource?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {!isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="journeyDestination">
                          Location
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Writie tour location"
                            {...register('journeyDestination')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.journeyDestination?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerNeed">
                        Customer need in brief
                      </label>
                      <div className="col-lg-8">
                        <textarea
                          type="text"
                          className="form-txtarea form-control"
                          rows="4"
                          placeholder="Write Overview Here"
                          {...register('customerNeed')}></textarea>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.customerNeed?.message}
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

        <div>
          <div className="row">
            <div className="form-group mb-3 row gap-2">
              <div className="col-lg-12 p-0 text-end">
                <button
                  type="reset"
                  className="btn btn-lg me-4"
                  style={{
                    backgroundColor: '#fff',
                    border: '1px solid #362465'
                  }}
                  onClick={() => {
                    reset();
                    setSelectedDropdownPackage([]);
                    setSelectedJourneyDate(null);
                    setFormValues(initialFormValues);
                    updateInquiryType('2');
                    setIsTourSpecificInquiry(true);
                    setIsCreate(true);
                  }}>
                  Reset
                </button>
                <button
                  type="submit"
                  className="btn btn-lg"
                  style={{ backgroundColor: '#362465', color: '#fff' }}>
                  {isCreate ? 'Save Inquiry' : 'Update Inquiry'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Fragment>
  );
};

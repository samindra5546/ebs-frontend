import moment from 'moment';
import { Fragment, useRef, useState } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';
import Select from 'react-select';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomDatePicker } from '../../../shared/hook-form-components';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import useHookForm from '../../../shared/hooks/useHookForm';
import { TourDialpadStyleSelect } from '../common/tour-dialpad-style-select.component';
import { childAgesList } from '../package-booking/staticData/staticData';
import { TourSmallCounter } from '../package-booking/tour-small-counter.component';
import { trimObjectValues } from '../../../utilities/trimObjectValues';
import {
  emailAddressPattern,
  mobileNumberPattern
} from '../../../utilities/validationUtils';

export const PackageInquirySetup = () => {
  // * Hooks
  const inputFormRef = useRef(null);
  const selectRef = useRef(null);
  const inquiryNumberRef = useRef(null);

  // * Init Data
  const nonInputVariablesInitial = {
    noOfAdults: 1,
    noOfChilds: 0,
    noOfInfants: 0
  };

  // * States
  const [isTourSpecificInquiry, setIsTourSpecificInquiry] = useState(true);
  const [savedInquiryId, setSavedInquiryId] = useState('');
  const [packageId, setPackageId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [isCreate, setIsCreate] = useState(true);
  const [inquiryType, setInquiryType] = useState('2');
  const [selectedDropdownPackage, setSelectedDropdownPackage] = useState([]);
  const [travelerAddPanelOpenStatus, setTravelerAddPanelOpenStatus] =
    useState(false);
  const [nonInputVariables, setNonInputVariables] = useState(
    nonInputVariablesInitial
  );
  const [showZeroTravelerError, setShowZeroTravelerError] = useState(false);
  const [hajjUmrahDisabled, setHajjUmrahDisabled] = useState(false);
  const [customInquiryDisabled, setCustomInquiryDisabled] = useState(false);
  const [tourPackageInquiryDisabled, setTourPackageInquiryDisabled] =
    useState(false);

  const [initialFormValues, setInitialFormValues] = useState({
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
    locationId: null,
    ...nonInputVariablesInitial,
    selectedDropdownPackage
  });

  const [updatedData, setUpdatedData] = useState(null);
  const [inquiryNumber, setInquiryNumber] = useState(null);
  // TODO: set initially updated data for edit mode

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

  const updateInquiryType = (type) => {
    setInquiryType(type);
    setValue('inquiryType', type);
  };

  const piSchema = yup
    .object({
      customerName: yup
        .string()
        .trim()
        .max(100, 'Maximum customer name length can be 100 characters')
        .required('Name is required')
        .matches(
          /^[a-zA-Z\s.'-]+$/,
          'Name must contain only english characters'
        ),
      customerEmail: yup
        .string()
        .trim()
        .required('Email is required')
        .matches(
          emailAddressPattern,
          'Email must have at least 2 characters before @ sign and be a valid email address'
        ),
      customerMobile: yup
        .string()
        .trim()
        .required('Mobile number is required')
        .matches(mobileNumberPattern, 'Enter a valid mobile number'),
      customerNeed: yup.string().trim().nullable(),
      isHajjUmrah: yup.boolean(),
      journeyDate: yup.date().required('Date is required'),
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

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    clearErrors,
    control,
    formState: { errors }
  } = useHookForm({
    schema: piSchema,
    defaultValues: initialFormValues
  });

  const {
    fields: childAges,
    append: appendChildAge,
    remove: removeChildAge
  } = useFieldArray({
    name: 'childAges',
    control: control
  });

  const [inquiryTypeWatch, isHajjUmrahWatch] = useWatch({
    control,
    name: ['inquiryType', 'isHajjUmrah']
  });

  const handlePackageType = () => {
    if (isHajjUmrahWatch === true) {
      setCustomInquiryDisabled(true);
      setHajjUmrahDisabled(true);
    }
    if (isHajjUmrahWatch === false && inquiryTypeWatch == 1) {
      setTourPackageInquiryDisabled(true);
      setHajjUmrahDisabled(true);
    }
    if (isHajjUmrahWatch === false && inquiryTypeWatch == 2) {
      setTourPackageInquiryDisabled(true);
      setHajjUmrahDisabled(true);
      setCustomInquiryDisabled(true);
    }
  };

  const { mutate: piCreateMutation, isLoading: inquiryCreateLoading } =
    usePostMutation(`/packageInquiries`, {
      onSuccess: ({ data }) => {
        setShowZeroTravelerError(false);
        setInitialFormValues(data);
        setInquiryNumber(data?.inquiryNumber);
        // setFormValues(data);
        setIsCreate(false);
        setSavedInquiryId(data?.id);

        handlePackageType();
      }
    });

  const { mutate: piUpdateMutate, isLoading: inquiryUpdateLoading } =
    usePutMutation(`/packageInquiries/${savedInquiryId}`, {
      onSuccess: ({ data }) => {
        // setFormValues(data?.data);
        // setNonInputVariables(nonInputVariablesInitial);
        setShowZeroTravelerError(false);
        setInitialFormValues(data?.data);
        setIsCreate(false);
      }
    });

  const onSubmit = (data) => {
    // trim all string values in the data object
    const trimmedData = trimObjectValues(data);

    if (inquiryType === '2') {
      trimmedData.locationId = locationId;
      trimmedData.packageId = packageId;
      trimmedData.journeyDestination = null;
    } else {
      trimmedData.locationId = null;
      trimmedData.packageId = null;
      trimmedData.isHajjUmrah = false;
    }
    trimmedData.journeyDate = moment(trimmedData.journeyDate).format(
      'YYYY-MM-DDTHH:mm:ss.SSS'
    );
    trimmedData.childAges = trimmedData.childAges?.map((item) => item.age);
    const finalData = { ...trimmedData, ...nonInputVariables };

    setUpdatedData({ ...finalData, selectedDropdownPackage });

    if (isCreate) {
      piCreateMutation(finalData);
    } else {
      piUpdateMutate(finalData);
    }
  };

  const { data: packageList } = useGetQuery(
    ['package_search_list'],
    `/tourPackages/packagesForInquiry`
  );

  const tourPackageDropdownList = packageList
    ?.filter((item) => item.isHajjUmrah === false)
    .map((item) => ({
      label: item.packageNameCode,
      value: item
    }));

  const hajjPackageDropdownList = packageList
    ?.filter((item) => item.isHajjUmrah === true)
    .map((item) => ({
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
    // clearErrors();
    // reset();
    setValue('customerName', data.customerName);
    setValue('customerEmail', data.customerEmail);
    setValue('customerMobile', data.customerMobile);
    setValue('inquiryType', data.inquiryType);
    setValue('isHajjUmrah', data.isHajjUmrah);
    setValue('customerNeed', data.customerNeed);
    setValue('journeySource', data.journeySource);
    setValue('journeyDestination', data.journeyDestination);
    if (data.journeyDate) {
      setValue('journeyDate', moment(data.journeyDate).format('dd-MMM-yyyy'));
    }
    setValue('locationId', data.locationName);
    setValue('packageId', data.packageName);

    // Reset childAges fields
    const currentChildAges = getValues('childAges');
    const initialChildAges = data.childAges || [];

    // Remove excess child ages if there are more than initial ones
    if (currentChildAges.length > initialChildAges.length) {
      for (
        let i = currentChildAges.length - 1;
        i >= initialChildAges.length;
        i--
      ) {
        removeChildAge(i);
      }
    }

    // Add missing child ages
    for (let i = 0; i < initialChildAges.length; i++) {
      if (!currentChildAges[i]) {
        appendChildAge({ age: initialChildAges[i] });
      } else {
        setValue(`childAges.${i}.age`, initialChildAges[i]);
      }
    }

    setNonInputVariables({
      noOfAdults: data.noOfAdults,
      noOfChilds: data.noOfChilds,
      noOfInfants: data.noOfInfants
    });

    // data.childAges.map((age) => {
    //   appendChildAge({ age: age });
    // });
    inquiryNumberRef.current.value = data?.inquiryNumber ?? null;
    if (data?.selectedDropdownPackage) {
      handleDropdownChange(data.selectedDropdownPackage);
    }
  };

  const handleResetForm = () => {
    setFormValues(updatedData || initialFormValues);
    clearErrors();
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />

      <PageTitle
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
          <div className="col">
            <div className="card">
              <AppCardHeader title="Customer Information" />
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
                        htmlFor="customerMobile">
                        Number of Travellers
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div
                        className="col-lg-8"
                        onClick={(e) => e.stopPropagation()}>
                        <div
                          className="form-control d-flex align-items-center user-select-none justify-content-between text-dark fs-16"
                          onClick={() =>
                            setTravelerAddPanelOpenStatus((prev) => !prev)
                          }>
                          <span>
                            {`${nonInputVariables?.noOfAdults} Adult${
                              nonInputVariables?.noOfAdults > 1 ? 's' : ''
                            }`}
                            {` ${nonInputVariables?.noOfChilds} Child${
                              nonInputVariables?.noOfChilds > 1 ? 'ren ' : ' '
                            }`}
                            {`${nonInputVariables?.noOfInfants} Infant${
                              nonInputVariables?.noOfInfants > 1 ? 's' : ''
                            }`}
                          </span>
                          <i className="fa-solid fa-chevron-down"></i>
                        </div>
                        {errors && (
                          <p className="text-danger m-0">
                            {nonInputVariables?.noOfAdults === 0 &&
                              showZeroTravelerError &&
                              'Minimum one adult is required'}
                          </p>
                        )}
                        {travelerAddPanelOpenStatus && (
                          <div className="form-validation mt-4">
                            <div className="row fs-5">
                              <div className="col-xl-12 d-flex justify-content-between">
                                <label>Adult (Above 12 years)</label>
                                <TourSmallCounter
                                  setNonInputVariables={setNonInputVariables}
                                  nonInputVariables={nonInputVariables}
                                  itemToModify="noOfAdults"
                                  onButtonClick={() => {
                                    !showZeroTravelerError &&
                                      setTimeout(() => {
                                        setShowZeroTravelerError(true);
                                      }, 500);
                                  }}
                                />
                              </div>

                              <div className="col-xl-12">
                                <div className="d-flex justify-content-between mt-2">
                                  <label>Child (Between 2 and 12 years)</label>
                                  <TourSmallCounter
                                    setNonInputVariables={setNonInputVariables}
                                    nonInputVariables={nonInputVariables}
                                    itemToModify="noOfChilds"
                                    onButtonClick={(buttonType) => {
                                      !showZeroTravelerError &&
                                        setTimeout(() => {
                                          setShowZeroTravelerError(true);
                                        }, 500);

                                      if (buttonType === 'add') {
                                        appendChildAge(
                                          { age: null },
                                          {
                                            shouldFocus: false
                                          }
                                        );
                                      } else {
                                        removeChildAge(childAges?.length - 1);
                                      }
                                    }}
                                  />
                                </div>
                              </div>

                              <div className="col-xl-12">
                                {nonInputVariables?.noOfChilds > 0 && (
                                  <p
                                    className="font-weight-light"
                                    style={{
                                      fontSize: '14px',
                                      fontWeight: 'bold'
                                    }}>
                                    Select Child Age
                                  </p>
                                )}
                                <div className="row gy-3 mb-3">
                                  {childAges.map((child, index) => {
                                    return (
                                      <div key={index} className="col-6">
                                        <div
                                          className="mx-auto"
                                          style={{ width: 'fit-content' }}>
                                          <TourDialpadStyleSelect
                                            items={childAgesList?.map(
                                              (childAge) => ({
                                                label: childAge?.age,
                                                value: childAge?.age
                                              })
                                            )}
                                            placeholderFn={() => {
                                              return `Child ${
                                                index + 1 > 0 && index + 1 < 10
                                                  ? `0${index + 1}`
                                                  : index + 1
                                              }`;
                                            }}
                                            fieldName="childAges"
                                            indexNumber={index}
                                            propertyName="age"
                                            setValue={setValue}
                                            getValues={getValues}
                                            register={register}
                                            errors={errors}
                                          />
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="col-xl-12">
                                <div className="d-flex justify-content-between mt-2">
                                  <label>Infant (Below 2 Years)</label>
                                  <TourSmallCounter
                                    setNonInputVariables={setNonInputVariables}
                                    nonInputVariables={nonInputVariables}
                                    itemToModify="noOfInfants"
                                    onButtonClick={() => {
                                      !showZeroTravelerError &&
                                        setTimeout(() => {
                                          setShowZeroTravelerError(true);
                                        }, 500);
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-2 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="isHajjUmrah">
                        Hajj/Umrah
                      </label>
                      <div className="col-lg-8 mt-2">
                        <input
                          defaultChecked={false}
                          className="form-check-input align-bottom"
                          role="switch"
                          type="checkbox"
                          disabled={hajjUmrahDisabled || inquiryTypeWatch == 1}
                          {...register('isHajjUmrah', {
                            onChange: (e) => {
                              if (isHajjUmrahWatch === true) {
                                updateInquiryType('2');
                                setIsTourSpecificInquiry(true);
                              }
                              setPackageId('');
                              setValue('packageId', '');
                              setSelectedDropdownPackage([]);
                            }
                          })}
                        />
                        <span className="px-2">Yes</span>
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
                            disabled={tourPackageInquiryDisabled}
                            type="radio"
                            checked={inquiryType === '2'}
                            className="form-check-input align-top"
                            onClick={() => {
                              updateInquiryType('2');
                              setIsTourSpecificInquiry(true);
                            }}
                          />
                          <span className="px-2">Package Inquiry</span>
                        </p>
                        <p className="d-inline-block mb-0 mx-3">
                          <input
                            type="radio"
                            disabled={
                              isHajjUmrahWatch === true || customInquiryDisabled
                            }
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
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <AppCardHeader
                title={
                  isTourSpecificInquiry
                    ? `Package ${isHajjUmrahWatch ? '(Hajj)' : '(Holiday)'} Inquiry`
                    : 'Custom Package Inquiry'
                }
              />
              <div className="card-body">
                <div className="row">
                  <div className="col-xl-8">
                    {isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel
                            id="packageId"
                            required
                            title="Package Name/Code"
                          />
                        </div>

                        <div className="col-lg-8">
                          <Select
                            ref={selectRef}
                            value={selectedDropdownPackage}
                            inputId="selectInputElement"
                            isClearable={true}
                            onChange={handleDropdownChange}
                            options={
                              isHajjUmrahWatch
                                ? hajjPackageDropdownList
                                  ? hajjPackageDropdownList
                                  : []
                                : tourPackageDropdownList
                                  ? tourPackageDropdownList
                                  : []
                            }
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
                      <div className="col-lg-4">
                        <FormLabel id="inquiryNumber" title="Inquiry ID" />
                      </div>

                      <div className="col-lg-8">
                        <input
                          ref={inquiryNumberRef}
                          disabled
                          id="inquiryNumber"
                          name="inquiryNumber"
                          type="text"
                          className="form-control"
                          placeholder={inquiryNumber ?? '---------------'}
                        />
                      </div>
                    </div>

                    {isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel
                            id="locationId"
                            required
                            title="Location"
                          />
                        </div>

                        <div className="col-lg-8">
                          <input
                            disabled
                            type="text"
                            className="form-control"
                            placeholder="Write holiday location"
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

                    <div className="mb-3">
                      <CustomDatePicker
                        min={new Date()}
                        control={control}
                        name="journeyDate"
                        format="dd-MMM-yyyy"
                        isRequired
                        label="When you want to go"
                        otherProps={{ style: { width: '100%' } }}
                        separator="center"
                      />
                    </div>

                    {!isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel
                            id="journeySource"
                            required
                            title="Where you leaving from"
                          />
                        </div>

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
                        <div className="col-lg-4">
                          <FormLabel
                            id="journeyDestination"
                            required
                            title="Location"
                          />
                        </div>

                        <div className="col-lg-8">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Write holiday location"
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
                      <div className="col-lg-4">
                        <FormLabel
                          id="customerNeed"
                          title="Customer need in brief"
                        />
                      </div>
                      {/* <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerNeed">
                        Customer need in brief
                      </label> */}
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

        <div className="mt-2 mb-4">
          <div className="row">
            <div className="form-group mb-3">
              <div className="col-lg-12 p-0 text-end">
                <CustomSubmit
                  isUpdateMood={!isCreate}
                  isLoading={inquiryUpdateLoading || inquiryCreateLoading}
                  onReset={handleResetForm}
                  isCancelButton={false}
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </Fragment>
  );
};


import { Fragment, useEffect, useRef, useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import {
  CustomAdvanceSelect,
  CustomCheck,
  CustomDatePicker
} from '../../../shared/hook-form-components';
import MyJoditEditor from '../../../shared/hook-form-components/MyJoditEditor';
import useHookForm from '../../../shared/hooks/useHookForm';
import { BOOKED_PACKAGES_LIST } from '../../constants/constants';
import { maxTwoDigitsAfterDecimal } from '../../tour-utils/helperUtils';
import { AppInput } from '../common/AppInput';
import { AppArrayInput } from '../common/app-array-input.component';
import { AppSelectControlled } from '../common/app-select-controlled.component';
import { AppTextarea } from '../common/app-textarea.component';
import { SearchableCreatableSelect } from '../common/searchable-creatable-select.component';
import { TourDialpadStyleSelect } from '../common/tour-dialpad-style-select.component';
import {
  getChildAgesArray,
  getPackageBookingFormSchema,
  getTravelerArray,
  packageBookingFormDefaultValues,
  resetTourPackageFormFields,
  setTourPackageFormSection
} from '../package-booking/package-booking-form-state';

import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import { SearchableSelect } from '../common/searchable-select.component';
import { handleTotalPackageCostPriceChange } from '../package-booking/bookingPaymentCalculationFunctions';
import { childAgesList } from '../package-booking/staticData/staticData';
import { TourSmallCounter } from '../package-booking/tour-small-counter.component';
import { TourCurrencyInput } from '../package-booking/tour-small-currency-input.component';
import { TourSmallInput } from '../package-booking/tour-small-input.component';

export const NewBookingSetup = ({ setSelectedPackage }) => {
  const finalPriceWarningMessageRef = useRef(null);
  const grossMarginWarningMessageRef = useRef(null);

  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    clearErrors,
    register,
    unregister,
    resetField,
    formState: { errors },
    trigger,
    reset
  } = useHookForm({
    schema: getPackageBookingFormSchema(),
    defaultValues: packageBookingFormDefaultValues
  });

  const nonInputVariablesInitial = {
    isPackageActivityBased: false,
    noOfTravelers: 1,
    noOfAdults: 1,
    noOfChilds: 0,
    noOfInfants: 0
  };
  const [nonInputVariables, setNonInputVariables] = useState(
    nonInputVariablesInitial
  );
  useEffect(() => {
    // This is to unregister the un-needed inputs from hook-form
    if (nonInputVariables?.isPackageActivityBased) {
      unregister('noOfDays');
      unregister('noOfNights');
    } else {
      unregister('activityDuration');
    }
  }, [nonInputVariables?.isPackageActivityBased]);

  const [travelerInformation, bookingDate, journeyDate, isHajjUmrah] = useWatch(
    {
      control,
      name: ['travelerInformation', 'bookingDate', 'journeyDate', 'isHajjUmrah']
    }
  );

  const [otherPolicy, setOtherPolicy] = useState(null);

  const {
    fields: travelers,
    append: appendTraveler,
    remove: removeTraveler
  } = getTravelerArray(control);

  const {
    fields: childAges,
    append: appendChildAge,
    remove: removeChildAge
  } = getChildAgesArray(control);

  const [travelerAddPanelOpenStatus, setTravelerAddPanelOpenStatus] =
    useState(false);
  const [travelerInfoPanelOpenStatus, setTravelerInfoPanelOpenStatus] =
    useState(false);

  // PAX Value Calculation 
  const [adult, child, infant] = useWatch({
    control,
    name: ['perAdultPrice', 'perChildPrice', 'perInfantPrice'],
  });

  useEffect(() => {
    const adultCount = nonInputVariables?.noOfAdults;
    const childCount = nonInputVariables?.noOfChilds
    const inFantCount = nonInputVariables?.noOfInfants;

    if (adultCount === 0) setValue('perAdultPrice', '')

    const subTotal =
      Number((adult * adultCount) || 0) +
      Number((child * childCount) || 0) +
      Number((infant * inFantCount) || 0);

    //extracting valid value for input field.
    const totalPAXPrice = !subTotal || subTotal < 0 ? '' : maxTwoDigitsAfterDecimal({ number: subTotal });

    //setting value
    setValue('totalPAXPrice', totalPAXPrice);
    setValue('paxWiseSubTotal', totalPAXPrice)
  }, [adult, child, infant, nonInputVariables?.noOfAdults, nonInputVariables?.noOfChilds, nonInputVariables?.noOfInfants]);

  // this uses client-side react-select component search
  const [customLocation, setCustomLocation] = useState(null);
  const { data: locations } = useGetQuery(
    ['locations'],
    `/locations/locationDropdown`,
    {
      select: (data) => {
        const dropdownData = data?.map((location) => ({
          label: location?.displayName,
          value: location.id
        }));

        if (customLocation) {
          dropdownData?.push(customLocation);
        }

        return dropdownData;
      }
    }
  );

  function handleDefaultMarkup(generalPolicy) {
    if (generalPolicy?.defaultMarkup >= 0) {
      setValue(
        'defaultMarkup',
        parseFloat(
          maxTwoDigitsAfterDecimal({
            number: generalPolicy?.defaultMarkup
          })
        )
      );

      setValue(
        'defaultMarkupType',
        generalPolicy?.isDefaultMarkupInPercentage === true ||
          generalPolicy?.isDefaultMarkupInPercentage === null
          ? 2
          : 1
      );
    }
  }

  const { data: dataGeneralPolicy } = useGetQuery(
    ['general_policy'],
    `/generalPolicies`,
    {
      onSuccess: (result) => handleDefaultMarkup(result)
    }
  );

  // Submit Function
  const onSubmit = handleSubmit((data) => {
    const travelerListProcessed = [];

    data?.travelerInformation?.forEach((traveler) => {
      if (
        traveler?.age ||
        traveler?.emailAddress ||
        traveler?.gender ||
        traveler?.nidCardNumber ||
        traveler?.mobileNumber ||
        traveler?.name
      ) {
        const payloadTraveler = {
          age: traveler?.age,
          email: traveler?.emailAddress,
          gender: traveler?.gender || null,
          identityInformation: traveler?.nidCardNumber,
          mobileNumber: traveler?.mobileNumber,
          name: traveler?.name
        };
        travelerListProcessed?.push(payloadTraveler);
      }
    });

    let payload = {
      name: data?.bookingName,
      mobileNumber: data?.mobileNumber,
      bookingDate: data?.bookingDate,
      email: data?.bookingEmail,
      address: data?.invoiceAddress,
      packageName: data?.tourName,
      tourPackageId: data?.tourPackageId,
      packageCode: data?.tourCode,
      locationId:
        data?.tourLocation === data?.inquiryLocation // custom location
          ? null
          : data?.tourLocation,
      inquiryLocation: data?.inquiryLocation,
      tourDirection: data?.tourDirection,
      packageMode: data?.packageMode,
      travelMode: data?.travelMode,
      tourAudiences: data?.tourAudiences,
      journeyDate: data?.journeyDate,
      isHajjUmrahPackage: data?.isHajjUmrah,
      tourDescription: data?.tourDescription,
      packageBookingMethod: data?.tourPackageId ? 2 : 1, // 1 for inquiry-based booking
      refundPolicyId: data?.refundPolicyId === '' ? null : data?.refundPolicyId,
      otherPolicy: data?.otherPolicy,
      noOfTravellers: nonInputVariables?.noOfTravelers,
      travellerInformation: travelerListProcessed,
      noOfAdults: nonInputVariables?.noOfAdults,
      noOfChilds: nonInputVariables?.noOfChilds,
      noOfInfants: nonInputVariables?.noOfInfants,
      paymentInstruction: data?.paymentInstruction,
      remarks: data?.remarks,
      packageSalesPriceWeb: data?.packageSalesPriceWeb,
      packageTotalCostPrice: data?.packageCostPrice,
      defaultMarkup: getValues('defaultMarkup'),
      currentMarkup: data?.currentMarkup,
      packageSalesPrice: data?.totalPackageSalesPrice,
      isDiscountInPercentage: parseInt(getValues('discountType')) !== 1,
      isPackageDefaultMarkupInPercentage:
        dataGeneralPolicy?.isDefaultMarkupInPercentage,
      IsPackageCurrentMarkUpInPercentage: null,
      isCurrentMarkUpBookingInPercentage:
        parseInt(getValues('currentMarkupType')) !== 1,
      discount: data?.discount,
      packageNetPrice: getValues('grandTotal'),
      totalPaid: getValues('totalPaid'),
      totalDue: getValues('totalDue'),
      childPolicyIds: data?.childPolicies === '' ? null : data?.childPolicies,
      bookingChildAge: data?.childAges?.map((childAge) => childAge?.age),
      perAdultPrice: data?.perAdultPrice ? Number(data?.perAdultPrice) : 0,
      perChildPrice: data?.perChildPrice ? Number(data?.perChildPrice) : 0,
      perInfantPrice: data?.perInfantPrice ? Number(data?.perInfantPrice) : 0,
      isConvenienceFeeInPercentage: parseInt(getValues('convenienceFeeType')) !== 1,
      convenienceFee: data?.convenienceFee,
    };

    if (nonInputVariables?.isPackageActivityBased) {
      payload = {
        ...payload,
        activityDuration: data?.activityDuration,
        noOfNights: null,
        noOfDays: null
      };
    } else {
      payload = {
        ...payload,
        activityDuration: null,
        noOfNights: data?.noOfNights,
        noOfDays: data?.noOfDays
      };
    }
    if (manualValidationCheck()) {
      tourPostMutate(payload);
    }
  });

  const manualValidationCheck = () => {
    if (
      nonInputVariables?.noOfTravelers < 1 ||
      nonInputVariables?.noOfAdults < 1 ||
      nonInputVariables?.noOfChilds < 0 ||
      nonInputVariables?.noOfInfants < 0
    ) {
      return false;
    }
    return true;
  };

  // package booking post
  const { mutate: tourPostMutate, isLoading: tourPostLoading } =
    usePostMutation(`/tourBookings`, {
      onSuccess: () => {
        navigate(BOOKED_PACKAGES_LIST);
      }
    });

  // Don't fetch package data initially, it already comes with booking or inquiry response
  // Or it will be blank for new form
  const [packageFetchId, setPackageFetchId] = useState(null);
  useGetQuery(
    [`single-package-for-package-booking-form-${packageFetchId}`],
    `/tourPackages/package-code/${packageFetchId}`,
    {
      enabled: packageFetchId !== null,
      onSuccess: (data) => {
        const modifiedData = {
          ...data,
          tourPackageId: data?.id,
          tourAudiences: data?.tourAudiences
        };
        if (modifiedData.id) {
          delete modifiedData.id;
        }
        setTourPackageFormSection(modifiedData, setValue, locations, trigger);

        data?.perPersonCost &&
          setValue(
            'perPersonCostPrice',
            maxTwoDigitsAfterDecimal({ number: data?.perPersonCost })
          );

        data?.perPersonCost &&
          setValue(
            'packageSalesPriceWeb',
            maxTwoDigitsAfterDecimal({ number: data?.packageSalesPriceWeb })
          );
        data?.tourAudiences && setValue('tourAudiences', data?.tourAudiences);

        setNonInputVariables((prev) => ({
          ...prev,
          isPackageActivityBased: data?.activity === 1 ? true : false
        }));
      }
    }
  );

  // this uses client-side react-select component search
  // const [customPackage, setCustomPackage] = useState(null);
  const { data: packageDropdown } = useGetQuery(
    ['tour-packages', isHajjUmrah],
    '/tourPackages/package-code/active-all',
    {
      select: (data) => {
        const dropdownData = data?.map((tourPackage) => ({
          label: `${tourPackage?.packageName}, ${tourPackage?.tourCode}`,
          value: tourPackage?.tourCode,
          packageName: tourPackage?.packageName,
          packageId: tourPackage?.id
        }));

        // if (customPackage?.value) {
        //   dropdownData?.push(customPackage);
        // }

        return dropdownData;
      },
      enabled: true
    },
    {
      isHajjUmrah: !!isHajjUmrah
    }
  );

  // data for tour directions
  const { data: tourDirections } = useGetQuery(
    ['tour-directions'],
    `/tourPackages/tourDirections`,
    {
      select: (data) =>
        data?.map((location) => ({
          id: location.name,
          name: location?.value
        }))
    }
  );

  // data for travel modes
  const { data: travelModes } = useGetQuery(
    ['travel-modes'],
    `/tourPackages/travelModes`,
    {
      select: (data) =>
        data?.map((location) => ({
          id: location.name,
          name: location?.value
        }))
    }
  );

  // data for travel modes
  const { data: packageModes } = useGetQuery(
    ['package-modes'],
    `/tourPackages/packageModes`,
    {
      select: (data) =>
        data?.map((packageMode) => ({
          id: packageMode.name,
          name: packageMode?.displayName
        }))
    }
  );

  // data for audiences / 'Package For'
  const { data: audiences } = useGetQuery(
    ['package-for-audiences'],
    `/tourPackages/audience/active-all`,
    {
      select: (data) =>
        data?.map((audience) => ({
          id: audience.id,
          name: audience?.audienceName
        }))
    }
  );

  const { data: genders } = useGetQuery(
    ['tour-genders'],
    `/tourBookings/gender/list`,
    {
      select: (data) =>
        data?.map((gender) => ({
          id: gender.value,
          name: gender?.type
        }))
    }
  );

  // data for child policy dropdown
  const { data: refundPolicyDropdown } = useGetQuery(
    ['refund-policy'],
    '/refundPolicies/active-all',
    {
      select: (data) =>
        data?.map((policy) => ({
          id: policy?.id,
          name: policy?.policyTitle
        }))
    }
  );

  // data for child policy dropdown
  const { data: childPolicyDropdown } = useGetQuery(
    ['child-policies'],
    '/childPolicies/active-all',
    {
      select: (data) =>
        data?.map((policy) => ({
          name: policy?.policyTitle,
          id: policy?.id
        }))
    }
  );

  const [showZeroTravelerError, setShowZeroTravelerError] = useState(false);
  // whenever an adult or child is added, noOfTravelers gets updated
  useEffect(() => {
    setNonInputVariables((prev) => ({
      ...prev,
      noOfTravelers:
        nonInputVariables?.noOfChilds +
        nonInputVariables?.noOfAdults +
        nonInputVariables?.noOfInfants
    }));
  }, [
    nonInputVariables?.noOfChilds,
    nonInputVariables?.noOfAdults,
    nonInputVariables?.noOfInfants
  ]);

  const handleReset = () => {
    reset();
    setNonInputVariables(nonInputVariablesInitial);
    handleDefaultMarkup(dataGeneralPolicy);
  };

  useEffect(() => {
    function hideTravelerAddPanel() {
      setTravelerAddPanelOpenStatus(false);
    }

    document.addEventListener('click', hideTravelerAddPanel);

    return () => {
      document.removeEventListener('click', hideTravelerAddPanel);
    };
  }, []);

  const handleTravelerAdd = () => {
    if (travelerInformation?.length < nonInputVariables?.noOfTravelers) {
      appendTraveler({}, { shouldFocus: false });
    }
  };

  /**
   * @typedef {Object} PaymentValues
   * @property {Number} packageCostPrice - Total package cost price
   * @property {Number} currentMarkup - Current markup
   * @property {Number} discount - Discount applicable
   * @property {Number} defaultMarkup - Default markup
   */
  /**
   * @param {Object} params
   * @param {('input' | 'api')} params.source - the source of the data
   * @param {PaymentValues} [params.data] - data supplied by the api response
   */
  function calculatePayment({ source, data }) {
    handleTotalPackageCostPriceChange({
      source,
      getValues,
      setValue,
      ...(source === 'api' ? { data } : {})
    });

    if (
      finalPriceWarningMessageRef.current &&
      getValues('grandTotal') < 0
    ) {
      if (finalPriceWarningMessageRef.current.style.display === 'none') {
        finalPriceWarningMessageRef.current.style.display = 'block';
      }
    } else {
      if (finalPriceWarningMessageRef.current.style.display === 'block') {
        finalPriceWarningMessageRef.current.style.display = 'none';
      }
    }

    if (grossMarginWarningMessageRef.current && getValues('grossMargin') < 0) {
      if (grossMarginWarningMessageRef.current.style.display === 'none') {
        grossMarginWarningMessageRef.current.style.display = 'block';
      }
    } else {
      if (grossMarginWarningMessageRef.current.style.display === 'block') {
        grossMarginWarningMessageRef.current.style.display = 'none';
      }
    }
  }

  useEffect(() => {
    if (bookingDate && journeyDate) {
      trigger('journeyDate');
      trigger('bookingDate');
    }
  }, [bookingDate, journeyDate]);

  const handleHajjUmrahChange = ({ type, prevState, value, handler }) => {
    setValue('tourPackageId', null);
    setValue('tourCode', null);
    resetTourPackageFormFields(resetField);
    handler(!value);
  };

  return (
    <>
      <PageTitle activeMenu={'New Booking'} motherMenu="Package" />

      <CreateOrBackToList
        path="/booked-package"
        type={'list'}
      // refetch={refetch}
      />
      <form onSubmit={onSubmit} noValidate>
        <div className="card">
          <AppCardHeader title="Booking Customer Info" />

          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">
                  <AppInput
                    isRequired
                    name="bookingName"
                    label="Customer Name"
                    placeholder="Name here"
                    register={register}
                    errors={errors}
                  />
                  <AppInput
                    isRequired
                    name="bookingEmail"
                    label="Customer Email"
                    placeholder="Email here"
                    register={register}
                    errors={errors}
                  />
                  <AppInput
                    isRequired
                    name="invoiceAddress"
                    label="Invoice Address"
                    placeholder="Invoice address here"
                    register={register}
                    errors={errors}
                    isMultiline
                  />
                </div>
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <div className="col-lg-4 col-form-label">
                      <FormLabel required title="Booking Date" />
                    </div>
                    <div className="col-lg-6">
                      <CustomDatePicker
                        isRequired
                        name="bookingDate"
                        label="Booking Date"
                        hideLabel
                        readOnly
                        control={control}
                      />
                    </div>
                  </div>

                  <AppInput
                    isRequired
                    name="mobileNumber"
                    label="Mobile Number"
                    placeholder="Mobile number here"
                    register={register}
                    errors={errors}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <AppCardHeader title="Booking Information">
            <div className="d-flex align-items-center gap-3">
              <FormLabel xl={true} title="Is Hajj/Umrah" />

              <div className="mt-1">
                <CustomCheck
                  name="isHajjUmrah"
                  type="switch"
                  control={control}
                  hideLabel
                  inlineLabel
                  position="4/8"
                  isSwitchSingleItem={true}
                  options={[
                    { label: 'Yes', value: true },
                    { label: 'No', value: false }
                  ]}
                  fieldName="Hajj Umrah"
                  onChange={handleHajjUmrahChange}
                />
              </div>
            </div>
          </AppCardHeader>

          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">
                  <SearchableSelect
                    onChange={(e) => {
                      setSelectedPackage && setSelectedPackage(e);
                      if (!e) {
                        setValue('tourPackageId', null);
                        setValue('tourAudiences', null);
                        resetTourPackageFormFields(resetField);
                      } else {
                        setValue('tourPackageId', e?.packageId);
                        setPackageFetchId(e?.packageId);

                        // setting selected package in the parent (setup) component
                        // for payment component use
                        setSelectedPackage({
                          id: e?.packageId,
                          code: e?.value,
                          name: e?.packageName
                        });
                      }
                    }}
                    fieldName="tourCode"
                    label="Holiday Code"
                    items={packageDropdown}
                    // isRequired
                    control={control}
                  />

                  <SearchableCreatableSelect
                    onChange={(e) => {
                      if (e?.__isNew__) {
                        setCustomLocation(e);
                      }
                      setValue('inquiryLocation', e?.label);
                    }}
                    fieldName="tourLocation"
                    label="Holiday Location"
                    items={locations}
                    isRequired
                    control={control}
                    customErrorMessage={
                      getValues('inquiryLocation')?.length > 100
                        ? 'Maximum 100 characters'
                        : ''
                    }
                  />

                  <AppSelectControlled
                    items={travelModes}
                    name="travelMode"
                    label="Travel Mode"
                    placeholder="Select travel mode"
                    isRequired
                    control={control}
                  />

                  <AppSelectControlled
                    items={packageModes}
                    onChange={(e) => {
                      const packageMode = e.target.value;
                      setNonInputVariables((prev) => ({
                        ...prev,
                        isPackageActivityBased:
                          packageMode === 'ACTIVITY_BASED' ? true : false
                      }));
                    }}
                    name="packageMode"
                    label="Package Mode"
                    placeholder="Select package mode"
                    isRequired
                    control={control}
                  />

                  <div className="mb-3 row">
                    <div className="col-lg-4">
                      <FormLabel xl title="Package For" />
                    </div>
                    <div className="col-lg-6">
                      <CustomAdvanceSelect
                        control={control}
                        // defaultValue={stepOneData?.suitableFor}
                        name="tourAudiences"
                        hideLabel
                        options={audiences}
                        isRequired
                        isMultiSelect
                        position="3/8"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-lg-6">
                  <AppInput
                    name="tourName"
                    label="Holiday Name"
                    placeholder="Enter holiday name"
                    isRequired
                    register={register}
                    errors={errors}
                  />

                  <AppSelectControlled
                    items={tourDirections}
                    name="tourDirection"
                    label="Holiday Direction"
                    placeholder="Select holiday direction"
                    isRequired
                    control={control}
                  />

                  <div className="form-group mb-3 row">
                    <label className="col-lg-4 col-form-label">
                      Journey Date<span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <CustomDatePicker
                        isRequired
                        name="journeyDate"
                        label="Journey Date"
                        hideLabel
                        control={control}
                      />
                    </div>
                  </div>

                  {nonInputVariables?.isPackageActivityBased ? (
                    <AppInput
                      name="activityDuration"
                      label="Activity Duration (In Hours)"
                      placeholder="Enter the activity duration"
                      isRequired
                      register={register}
                      errors={errors}
                    />
                  ) : null}

                  {!nonInputVariables?.isPackageActivityBased ? (
                    <AppInput
                      type="number"
                      name="noOfNights"
                      label="No. of Nights"
                      placeholder="Enter number of nights"
                      onChange={(e) => {
                        if (!Number.isNaN(parseInt(e.target.value))) {
                          setValue('noOfDays', parseInt(e.target.value) + 1);
                          clearErrors(['noOfDays']);
                        } else {
                          resetField('noOfDays');
                        }
                      }}
                      isRequired
                      register={register}
                      errors={errors}
                    />
                  ) : null}

                  {!nonInputVariables?.isPackageActivityBased ? (
                    <AppInput
                      disabled
                      name="noOfDays"
                      label="No. of Days"
                      placeholder="Enter number of days"
                      isRequired
                      register={register}
                      errors={errors}
                    />
                  ) : null}
                </div>
                <div className="col-xl-12">
                  <AppTextarea
                    name="tourDescription"
                    label="Holiday Highlights"
                    placeholder="Enter holiday highlights"
                    rows={5}
                    isRequired
                    twoColumns
                    control={control}
                  />

                  <AppTextarea
                    name="paymentInstruction"
                    label="Payment Instruction"
                    placeholder="Enter payment instruction"
                    twoColumns
                    rows={3}
                    control={control}
                  />

                  <AppTextarea
                    name="remarks"
                    label="Remarks"
                    placeholder="Enter remarks"
                    twoColumns
                    rows={3}
                    control={control}
                  />


                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="card">
          <AppCardHeader title="Booking Policy" />

          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">
                  <AppSelectControlled
                    items={refundPolicyDropdown}
                    name="refundPolicyId"
                    label="Refund Policy"
                    placeholder="Select Item"
                    control={control}
                  />
                </div>
                <div className="col-xl-6">
                  <AppSelectControlled
                    control={control}
                    label="Child Policy"
                    name="childPolicies"
                    placeholder="Select Item"
                    items={childPolicyDropdown}
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-xl-12">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-2 col-form-label"
                      htmlFor={'childPolicies'}>
                      Other Policy
                    </label>
                    <div className="col-lg-9">
                      <MyJoditEditor
                        value={otherPolicy ?? ''}
                        control={control}
                        name="otherPolicy"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="card overflow-hidden"
          style={{
            ...(travelerInfoPanelOpenStatus
              ? { height: 'auto' }
              : { height: '74px' })
          }}>
          <AppCardHeader title="Travelers Information">
            <div className="form-check form-switch">
              <input
                defaultChecked={travelerInfoPanelOpenStatus}
                className="form-check-input"
                type="checkbox"
                role="switch"
                checked={travelerInfoPanelOpenStatus}
                onChange={() => setTravelerInfoPanelOpenStatus((prev) => !prev)}
              />
            </div>
          </AppCardHeader>

          {travelers?.map((traveler, index) => (
            <Fragment key={traveler.id}>
              {index !== 0 && <hr />}
              <div className="card-body">
                <div className="d-flex justify-content-end align-items-center pb-4">
                  <button
                    type="button"
                    className="btn btn-danger shadow btn-xs sharp"
                    onClick={() => removeTraveler(index)}>
                    <i className="fa fa-trash"></i>
                  </button>
                </div>

                <div className="form-validation">
                  <div className="row">
                    <div className="col-xl-6">
                      <AppArrayInput
                        fieldName="travelerInformation"
                        indexNumber={index}
                        propertyName="name"
                        label="Name"
                        placeholder="Traveler name here"
                        register={register}
                        errors={errors}
                      />
                      <AppArrayInput
                        fieldName="travelerInformation"
                        indexNumber={index}
                        propertyName="mobileNumber"
                        label="Mobile Number"
                        placeholder="Traveler mobile number here"
                        register={register}
                        errors={errors}
                      />
                      <AppArrayInput
                        fieldName="travelerInformation"
                        indexNumber={index}
                        propertyName="emailAddress"
                        label="Email Address"
                        placeholder="Traveler email address here"
                        register={register}
                        errors={errors}
                      />
                    </div>
                    <div className="col-xl-6">
                      <AppArrayInput
                        fieldName="travelerInformation"
                        indexNumber={index}
                        propertyName="age"
                        label="Age"
                        placeholder="Traveler age here"
                        register={register}
                        errors={errors}
                      />
                      <AppArrayInput
                        fieldName="travelerInformation"
                        indexNumber={index}
                        propertyName="nidCardNumber"
                        label="NID Card Number"
                        placeholder="Traveler NID card number here"
                        register={register}
                        errors={errors}
                      />
                      <AppSelectControlled
                        name={`travelerInformation.${index}.gender`}
                        items={genders}
                        label="Gender"
                        placeholder="Select gender"
                        control={control}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Fragment>
          ))}

          <div className="row">
            <div className="col-lg-6 offset-lg-5 card-body ">
              <div className="col-lg-10 d-flex gap-3 justify-content-end">
                <button
                  style={{ backgroundColor: '#362465' }}
                  onClick={handleTravelerAdd}
                  type="button"
                  className="btn btn-primary">
                  Add More
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          <AppCardHeader title="PAX Wise Price" />
          <div className="card-body">
            <div className="form-group mb-3 row">
              <label className="col-lg-2 col-form-label">
                Number of Travelers
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div
                onClick={(e) => e.stopPropagation()}
                className="col-lg-9">
                <div
                  className="form-control d-flex align-items-center user-select-none justify-content-between text-muted fs-6"
                  onClick={() => {
                    setTravelerAddPanelOpenStatus((prev) => !prev);
                  }}>
                  <span>
                    {`${nonInputVariables?.noOfAdults} Adult${nonInputVariables?.noOfAdults > 1 ? 's' : ''
                      }`}
                    {` ${nonInputVariables?.noOfChilds} Child${nonInputVariables?.noOfChilds > 1 ? 'ren ' : ' '
                      }`}
                    {`${nonInputVariables?.noOfInfants} Infant${nonInputVariables?.noOfInfants > 1 ? 's' : ''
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
                {errors && (
                  <p className="text-danger m-0">
                    {
                      errors?.['childAges']?.find(
                        (v) => v?.['age']?.message
                      )?.['age']?.message
                    }
                  </p>
                )}

                {nonInputVariables?.noOfTravelers < 0 ||
                  nonInputVariables?.noOfAdults < 0 ||
                  nonInputVariables?.noOfChilds < 0 ||
                  (nonInputVariables?.noOfInfants < 0 && (
                    <p className="text-danger m-0">
                      Incorrect Traveler Count
                    </p>
                  ))}

                {travelerAddPanelOpenStatus && (
                  <div className="form-validation mt-4">
                    <div className="row fs-5 gy-3">
                      {/* Adult  */}
                      <div className="col-xl-12 pe-0 row justify-content-between align-items-center">
                        <label className='col-5'>Adult (12 years and above)</label>
                        <div className="col-3 d-flex align-items-center justify-content-start">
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
                        <div className="col-4 ml-auto p-0 d-flex justify-content-end">
                          <TourCurrencyInput
                            className='w-100 p-0 '
                            name="perAdultPrice"
                            currency="BDT"
                            register={register}
                            onChange={(e) => {
                              setValue('perAdultPrice', e?.target?.value)
                            }}
                            errors={errors}
                          />
                        </div>
                      </div>
                      {/* Children  */}
                      <div className="col-xl-12 pe-0 row justify-content-between align-items-center">

                        <label className="col-5">Child (2 years - under 12 years)</label>
                        <div className="col-3 d-flex justify-content-start align-items-center">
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
                        <div className="col-4 ml-auto p-0 d-flex justify-content-end">
                          {
                            nonInputVariables?.noOfChilds > 0 ?
                              <TourCurrencyInput
                                className='w-100 p-0'
                                name="perChildPrice"
                                currency="BDT"
                                register={register}
                                onChange={(e) => {
                                  setValue('perChildPrice', e?.target?.value)
                                }}
                                errors={errors}
                              /> : null
                          }
                        </div>
                      </div>
                      {nonInputVariables?.noOfChilds > 0 ? (
                        <div className="col-xl-12">
                          <p
                            className="font-weight-light"
                            style={{ fontSize: '14px' }}>
                            Select age of child
                          </p>
                          <div className="row gy-3 mb-3">
                            {childAges.map((child, index) => {
                              return (
                                <div
                                  key={index}
                                  className="col-6 col-sm-6 col-md-4">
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
                                        return `Child ${index + 1 > 0 && index + 1 < 10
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
                      ) : null}

                      {/* Infant  */}
                      <div className="col-xl-12 pe-0 row justify-content-between align-items-center">
                        <label className="col-5">Infant (Below 2 years)</label>
                        <div className="col-3 d-flex justify-content-start align-items-center">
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
                        <div className="col-4 ml-auto p-0 d-flex justify-content-end">
                          {nonInputVariables?.noOfInfants ?
                            <TourCurrencyInput
                              className='w-100 p-0'
                              name="perInfantPrice"
                              currency="BDT"
                              onChange={(e) => {
                                setValue('perInfantPrice', e?.target?.value)
                              }}
                              register={register}
                              errors={errors}
                            />
                            : null
                          }
                        </div>
                      </div>
                      <hr className="" />
                      <div className="col-xl-12 pe-0 row justify-content-end align-items-center">
                        <label className="col-3 text-end">Sub Total</label>
                        <TourCurrencyInput
                          className='col-4 ml-auto p-0 d-flex justify-content-end'
                          name="totalPAXPrice"
                          isDisabled
                          currency="BDT"
                          register={register}
                          errors={errors} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <AppCardHeader title="Payment Details" />

          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-md-12 col-lg-10 offset-lg-3 col-xl-10 offset-xl-2 d-flex flex-column align-items-end">
                  <div className="col-12">
                    <TourSmallInput
                      name="perPersonCostPrice"
                      label="Package Cost Price (Per Person) :"
                      currency="BDT"
                      isRequired
                      isDisabled
                      register={register}
                      errors={errors}
                    />

                    <TourSmallInput
                      name="packageSalesPriceWeb"
                      label="Discounted Package Sales Price (Per Person in Web) :"
                      currency="BDT"
                      isRequired
                      isDisabled
                      register={register}
                      errors={errors}
                    />
                    <TourSmallInput
                      name="paxWiseSubTotal"
                      label="PAX Wise Sub Total :"
                      currency="BDT"
                      isDisabled
                      register={register}
                      errors={errors}
                    />

                    <TourSmallInput
                      name="packageCostPrice"
                      label="Total Package Cost Price :"
                      onChange={() => calculatePayment({ source: 'input' })}
                      currency="BDT"
                      isRequired
                      register={register}
                      errors={errors}
                      type="number"
                    />

                    <div className="form-group row mb-2">
                      <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                        <label
                          htmlFor="defaultMarkup"
                          className="mb-0 d-flex align-items-center gap-3">
                          Default Markup :
                        </label>
                      </div>
                      <div className="col-4" style={{ fontSize: '1rem' }}>
                        <div className="d-flex align-items-center">
                          <input
                            type="text"
                            className="form-control"
                            id="defaultMarkup"
                            {...register('defaultMarkup')}
                            readOnly={true}
                            style={{ textAlign: 'right' }}
                          />
                          {parseInt(getValues('defaultMarkupType')) === 1 ? (
                            <strong
                              className="text-end"
                              style={{ width: '5ch' }}>
                              BDT
                            </strong>
                          ) : (
                            <strong
                              className="text-end"
                              style={{ width: '5ch' }}>
                              %
                            </strong>
                          )}
                        </div>
                      </div>
                    </div>

                    <TourSmallInput
                      isDisabled
                      name="packagePriceAfterDefaultMarkup"
                      label="Total Package Price After Default Markup :"
                      currency="BDT"
                      register={register}
                      errors={errors}
                    />

                    <div className="form-group row mb-2">
                      <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                        <label
                          htmlFor="currentMarkup"
                          className="mb-0 d-flex align-items-center gap-3">
                          Current Markup :
                          <Controller
                            control={control}
                            name="currentMarkupType"
                            render={({ field }) => {
                              return (
                                <div className="d-flex flex-column flex-md-row gap-2">
                                  <div className="d-flex gap-2 align-items-center">
                                    <input
                                      type="radio"
                                      id="currentMarkupAmount"
                                      checked={
                                        parseInt(
                                          getValues('currentMarkupType')
                                        ) === 1
                                      }
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        trigger('currentMarkup');
                                        calculatePayment({ source: 'input' });
                                      }}
                                      value={1}
                                    />
                                    <label
                                      className={`mb-0 ${parseInt(
                                        getValues('currentMarkupType')
                                      ) === 1
                                          ? 'fw-bold'
                                          : ''
                                        }`}
                                      style={
                                        parseInt(
                                          getValues('currentMarkupType')
                                        ) === 1
                                          ? { color: '#000' }
                                          : { color: '#555' }
                                      }
                                      role="button"
                                      htmlFor="currentMarkupAmount">
                                      Amount
                                    </label>
                                  </div>

                                  <div className="d-flex gap-2 align-items-center">
                                    <input
                                      type="radio"
                                      id="currentMarkupPercentage"
                                      checked={
                                        parseInt(
                                          getValues('currentMarkupType')
                                        ) === 2
                                      }
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        trigger('currentMarkup');
                                        calculatePayment({ source: 'input' });
                                      }}
                                      value={2}
                                    />
                                    <label
                                      className={`mb-0 ${parseInt(
                                        getValues('currentMarkupType')
                                      ) === 2
                                          ? 'fw-bold'
                                          : ''
                                        }`}
                                      style={
                                        parseInt(
                                          getValues('currentMarkupType')
                                        ) === 2
                                          ? { color: '#000' }
                                          : { color: '#555' }
                                      }
                                      role="button"
                                      htmlFor="currentMarkupPercentage">
                                      Percentage
                                    </label>
                                  </div>
                                </div>
                              );
                            }}
                          />
                        </label>
                      </div>
                      <div className="col-4" style={{ fontSize: '1rem' }}>
                        <div className="d-flex align-items-center">
                          <input
                            type="number"
                            className="form-control"
                            id="currentMarkup"
                            {...register('currentMarkup', {
                              onChange: () =>
                                calculatePayment({ source: 'input' })
                            })}
                            style={{ textAlign: 'right' }}
                          />
                          {parseInt(getValues('currentMarkupType')) === 1 ? (
                            <strong
                              className="text-end"
                              style={{ width: '5ch' }}>
                              BDT
                            </strong>
                          ) : (
                            <strong
                              className="text-end"
                              style={{ width: '5ch' }}>
                              %
                            </strong>
                          )}
                        </div>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors?.['currentMarkup']?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <TourSmallInput
                      isDisabled
                      name="totalPackageSalesPrice"
                      label="Total Package Sales Price :"
                      currency="BDT"
                      register={register}
                      errors={errors}
                    />

                    <div className="form-group row mb-2">
                      <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                        <label
                          htmlFor="discount"
                          className="mb-0 d-flex align-items-center gap-3">
                          Discount :
                          <Controller
                            control={control}
                            name="discountType"
                            render={({ field }) => {
                              return (
                                <div className="d-flex flex-column flex-md-row gap-2">
                                  <div className="d-flex gap-2 align-items-center">
                                    <input
                                      type="radio"
                                      id="amount"
                                      checked={
                                        parseInt(getValues('discountType')) ===
                                        1
                                      }
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        trigger('discount');
                                        calculatePayment({ source: 'input' });
                                      }}
                                      value={1}
                                    />
                                    <label
                                      className={`mb-0 ${parseInt(getValues('discountType')) ===
                                          1
                                          ? 'fw-bold'
                                          : ''
                                        }`}
                                      style={
                                        parseInt(getValues('discountType')) ===
                                          1
                                          ? { color: '#000' }
                                          : { color: '#555' }
                                      }
                                      role="button"
                                      htmlFor="amount">
                                      Amount
                                    </label>
                                  </div>

                                  <div className="d-flex gap-2 align-items-center">
                                    <input
                                      type="radio"
                                      id="percentage"
                                      checked={
                                        parseInt(getValues('discountType')) ===
                                        2
                                      }
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        trigger('discount');
                                        calculatePayment({ source: 'input' });
                                      }}
                                      value={2}
                                    />
                                    <label
                                      className={`mb-0 ${parseInt(getValues('discountType')) ===
                                          2
                                          ? 'fw-bold'
                                          : ''
                                        }`}
                                      style={
                                        parseInt(getValues('discountType')) ===
                                          2
                                          ? { color: '#000' }
                                          : { color: '#555' }
                                      }
                                      role="button"
                                      htmlFor="percentage">
                                      Percentage
                                    </label>
                                  </div>
                                </div>
                              );
                            }}
                          />
                        </label>
                      </div>
                      <div className="col-4" style={{ fontSize: '1rem' }}>
                        <div className="d-flex align-items-center">
                          <input
                            type="number"
                            className="form-control"
                            id="discount"
                            {...register('discount', {
                              onChange: () =>
                                calculatePayment({ source: 'input' })
                            })}
                            style={{ textAlign: 'right' }}
                          />
                          {parseInt(getValues('discountType')) === 1 ? (
                            <strong
                              className="text-end"
                              style={{ width: '5ch' }}>
                              BDT
                            </strong>
                          ) : (
                            <strong
                              className="text-end"
                              style={{ width: '5ch' }}>
                              %
                            </strong>
                          )}
                        </div>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors?.['discount']?.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <TourSmallInput
                      isDisabled
                      name="totalPackageSalesPriceAfterDiscount"
                      label="Total Package Sales Price after discount :"
                      currency="BDT"
                      register={register}
                      errors={errors}
                    />
                    {/* Convenience Fee Section  */}
                    <div className="form-group row mb-2">
                      <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                        <label
                          htmlFor="convenienceFee"
                          className="mb-0 d-flex align-items-center gap-3">
                          Convenience Fee :
                          <Controller
                            control={control}
                            name="convenienceFeeType"
                            render={({ field }) => {
                              return (
                                <div className="d-flex flex-column flex-md-row gap-2">
                                  <div className="d-flex gap-2 align-items-center">
                                    <input
                                      type="radio"
                                      id="convenienceAmount"
                                      checked={
                                        parseInt(getValues('convenienceFeeType')) === 1
                                      }
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        trigger('convenienceFee');
                                        calculatePayment({ source: 'input' });
                                      }}
                                      value={1}
                                    />
                                    <label
                                      className={`mb-0 ${parseInt(getValues('convenienceFeeType')) === 1
                                        ? 'fw-bold'
                                        : ''
                                        }`}
                                      style={
                                        parseInt(getValues('convenienceFeeType')) === 1
                                          ? { color: '#000' }
                                          : { color: '#555' }
                                      }
                                      role="button"
                                      htmlFor="convenienceAmount">
                                      Amount
                                    </label>
                                  </div>

                                  <div className="d-flex gap-2 align-items-center">
                                    <input
                                      type="radio"
                                      id="conveniencePercentage"
                                      checked={
                                        parseInt(getValues('convenienceFeeType')) === 2
                                      }
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        trigger('convenienceFee');
                                        calculatePayment({ source: 'input' });
                                      }}
                                      value={2}
                                    />
                                    <label
                                      className={`mb-0 ${parseInt(getValues('convenienceFeeType')) === 2
                                        ? 'fw-bold'
                                        : ''
                                        }`}
                                      style={
                                        parseInt(getValues('convenienceFeeType')) === 2
                                          ? { color: '#000' }
                                          : { color: '#555' }
                                      }
                                      role="button"
                                      htmlFor="conveniencePercentage">
                                      Percentage
                                    </label>
                                  </div>
                                </div>
                              );
                            }}
                          />
                        </label>
                      </div>
                      <div className="col-4" style={{ fontSize: '1rem' }}>
                        <div className="d-flex align-items-center">
                          <input
                            type="number"
                            className="form-control"
                            id="convenienceFee"
                            {...register('convenienceFee', {
                              onChange: () =>
                                calculatePayment({ source: 'input' })
                            })}
                            style={{ textAlign: 'right' }}
                          />
                          {parseInt(getValues('convenienceFeeType')) === 1 ? (
                            <strong className="text-end" style={{ width: '5ch' }}>
                              BDT
                            </strong>
                          ) : (
                            <strong className="text-end" style={{ width: '5ch' }}>
                              %
                            </strong>
                          )}
                        </div>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors?.['convenienceFee']?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <TourSmallInput
                      isDisabled
                      name="grandTotal"
                      label="Grand Total :"
                      currency="BDT"
                      register={register}
                      errors={errors}
                    />

                    <div
                      ref={finalPriceWarningMessageRef}
                      style={{
                        textAlign: 'right',
                        display: 'none',
                        fontSize: '0.815rem'
                      }}
                      className="text-warning mt-3">
                      <i className="fa-solid fa-circle-info"></i> Total Package
                      Sales Price after discount is negative
                    </div>
                  </div>

                  <hr className="w-100" />

                  <div className="col-12">
                    <TourSmallInput
                      isDisabled
                      name="totalPaid"
                      label="Total Paid :"
                      currency="BDT"
                      register={register}
                      errors={errors}
                    />

                    <TourSmallInput
                      isDisabled
                      name="totalDue"
                      label="Total Due :"
                      currency="BDT"
                      register={register}
                      errors={errors}
                    />

                    <TourSmallInput
                      isDisabled
                      name="grossMargin"
                      label="Gross Margin :"
                      currency="BDT"
                      register={register}
                      errors={errors}
                    />

                    <div
                      ref={grossMarginWarningMessageRef}
                      style={{
                        textAlign: 'right',
                        display: 'none',
                        fontSize: '0.815rem'
                      }}
                      className="text-warning mt-3">
                      <i className="fa-solid fa-circle-info"></i> Gross margin
                      is negative
                    </div>
                  </div>

                  <div className="col-12 mt-3">
                    <div className="form-group mb-3 row gap-2">
                      <CustomSubmit
                        isLoading={tourPostLoading}
                        onReset={handleReset}
                        onUpdate={() => navigate(BOOKED_PACKAGES_LIST)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};

export default NewBookingSetup;

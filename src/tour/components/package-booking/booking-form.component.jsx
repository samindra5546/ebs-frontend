import React, { Fragment, useEffect, useState } from 'react';

import { DevTool } from '@hookform/devtools';
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import { dateFormatter } from '../../tour-utils/dateFormatter';
import { AppInput } from '../common/AppInput';
import { TourDateInput } from '../common/TourDateInput';
import { AppArrayInput } from '../common/app-array-input.component';
import { AppSelectControlled } from '../common/app-select-controlled.component';
import { AppTextarea } from '../common/app-textarea.component';
import { AppTourReadonlyInput } from '../common/app-tour-readonly-input.component';
import { SearchableCreatableSelect } from '../common/searchable-creatable-select.component';
import { reactSelectStyles } from '../common/searchable-select.component';
import MyJoditEditor from '../hook-form-components/MyJoditEditor';
import {
  getAdultsArray,
  getChildAgesArray,
  getChildrenArray,
  getInfantArray,
  getPackageBookingFormSchema,
  packageBookingFormDefaultValues,
  resetTourPackageFormFields,
  setPackageBookingForm,
  setTourPackageFormSection
} from './package-booking-form-state';
import { childAgesList } from './staticData/staticData';
import { TourSmallCounter } from './tour-small-counter.component';
import { TourSmallInput } from './tour-small-input.component';
import { TourSmallTextDisplay } from './tour-small-text-display.component';
import { TourDialpadStyleSelect } from '../common/tour-dialpad-style-select.component';
import { PACKAGE_BOOKING_CREATE } from '../../constants/constants';

export const BookingForm = ({
  inquiryId,
  bookingId,
  setSelectedPackage,
  fetchedFormData
}) => {
  const navigate = useNavigate();

  const [nonInputPaymentValues, setNonInputPaymentValues] = useState({
    perPersonCostPrice: null,
    defaultMarkup: null,
    packagePriceAfterDefaultMarkup: null,
    totalPackageSalesPriceAfterDiscount: null,
    totalPaid: 0,
    totalDue: null
  });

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
    trigger
  } = useForm({
    mode: 'all',
    resolver: yupResolver(getPackageBookingFormSchema()),
    defaultValues: packageBookingFormDefaultValues
  });

  console.log({errors})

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

  const [
    packageCostPrice,
    currentMarkup,
    totalPackageSalesPrice,
    discount,
    tourCode,
    inquiryLocation,
    otherPolicy,
    discountType,
    adultInformation,
    childInformation,
    infantInformation,
    defaultMarkupType,
    currentMarkupType
  ] = useWatch({
    control,
    name: [
      'packageCostPrice',
      'currentMarkup',
      'totalPackageSalesPrice',
      'discount',
      'tourCode',
      'inquiryLocation',
      'otherPolicy',
      'discountType',
      'adultInformation',
      'childInformation',
      'infantInformation',
      'defaultMarkupType',
      'currentMarkupType'
    ]
  });

  useEffect(() => {
    const packageCostPriceNumeric = parseFloat(packageCostPrice);
    const defaultMarkupNumeric = parseFloat(
      nonInputPaymentValues.defaultMarkup
    );

    // package price after applying default markup
    const calculatedPackagePriceAfterDefaultMarkup =
      packageCostPriceNumeric +
      packageCostPriceNumeric * (defaultMarkupNumeric / 100);
    if (calculatedPackagePriceAfterDefaultMarkup) {
      setNonInputPaymentValues((prev) => ({
        ...prev,
        packagePriceAfterDefaultMarkup: calculatedPackagePriceAfterDefaultMarkup
      }));
    }
  }, [packageCostPrice, nonInputPaymentValues.defaultMarkup]);

  useEffect(() => {
    // total package sales price
    let calculatedTotalPackageSalesPrice = 0;

    // if there is currentMarkup, then don't consider default markup for calculation
    // else keep the calculated package sales price with default markup.
    const currentMarkupNumeric = parseFloat(currentMarkup);
    const defaultMarkupNumeric = parseFloat(
      nonInputPaymentValues.defaultMarkup
    );
    const packageCostPriceNumeric = parseFloat(packageCostPrice);
    if (currentMarkupNumeric) {
      if (parseInt(currentMarkupType) === 1) {
        calculatedTotalPackageSalesPrice = packageCostPriceNumeric + currentMarkupNumeric;
      } else if (parseInt(currentMarkupType) === 2) {
        calculatedTotalPackageSalesPrice =
            packageCostPriceNumeric +
            packageCostPriceNumeric * (currentMarkupNumeric / 100);
      }
    } else {
      if (parseInt(defaultMarkupType) === 1) {
        calculatedTotalPackageSalesPrice = packageCostPriceNumeric + defaultMarkupNumeric;
      } else if (parseInt(defaultMarkupType) === 2) {
        calculatedTotalPackageSalesPrice =
            packageCostPriceNumeric +
            packageCostPriceNumeric * (defaultMarkupNumeric / 100);
      }
    }
    if (calculatedTotalPackageSalesPrice) {
      setValue('totalPackageSalesPrice', calculatedTotalPackageSalesPrice, {
        shouldValidate: true
      });
    } else if (packageCostPriceNumeric) {
      setValue('totalPackageSalesPrice', packageCostPriceNumeric, {
        shouldValidate: true
      });
    }
  }, [packageCostPrice, currentMarkup, nonInputPaymentValues.defaultMarkup,defaultMarkupType,currentMarkupType]);

  useEffect(() => {
    // total package sales price after discount
    // discountedTotal is totalPackageSalesPriceAfterDiscount
    const totalPackageSalesPriceNumeric = parseFloat(totalPackageSalesPrice);
    const discountNumeric = parseFloat(discount);
    const totalPaidNumeric = parseFloat(nonInputPaymentValues.totalPaid);

    let discountedTotal = totalPackageSalesPriceNumeric;
    if (discountNumeric) {
      if (parseInt(discountType) === 1) {
        discountedTotal = totalPackageSalesPriceNumeric - discountNumeric;
      } else if (parseInt(discountType) === 2) {
        discountedTotal =
          totalPackageSalesPriceNumeric -
          totalPackageSalesPriceNumeric * (discountNumeric / 100);
      }
    }
    if (discountedTotal >= 0 || discountedTotal < 0) {
      setNonInputPaymentValues((prev) => ({
        ...prev,
        totalPackageSalesPriceAfterDiscount: discountedTotal
      }));

      if (totalPaidNumeric) {
        setNonInputPaymentValues((prev) => ({
          ...prev,
          totalDue: discountedTotal - totalPaidNumeric
        }));
      } else {
        setNonInputPaymentValues((prev) => ({
          ...prev,
          totalDue: discountedTotal
        }));
      }
    }
  }, [
    totalPackageSalesPrice,
    discount,
    nonInputPaymentValues.totalPaid,
    discountType
  ]);

  const {
    fields: adults,
    append: appendAdult,
    remove: removeAdult
  } = getAdultsArray(control);
  const {
    fields: children,
    append: appendChild,
    remove: removeChild
  } = getChildrenArray(control);
  const {
    fields: childAges,
    append: appendChildAge,
    remove: removeChildAge
  } = getChildAgesArray(control);
  const {
    fields: infants,
    append: appendInfant,
    remove: removeInfant
  } = getInfantArray(control);

  const [travelerAddPanelOpenStatus, setTravelerAddPanelOpenStatus] =
    useState(false);
  const [travelerInfoPanelOpenStatus, setTravelerInfoPanelOpenStatus] =
    useState(false);

  // This initially sets data to the form based on the inquiry/booking response
  useEffect(() => {
    if (fetchedFormData?.id || fetchedFormData?.tourInquiryId) {
      // commonReset();
      // setBookingFormState(fetchedFormData);
      setPackageBookingForm(fetchedFormData, setValue);
      setNonInputPaymentValues({
        perPersonCostPrice: fetchedFormData?.perPersonCost,
        defaultMarkup: fetchedFormData?.defaultMarkup,
        totalPackageSalesPriceAfterDiscount: fetchedFormData?.packageNetPrice,
        totalDue: fetchedFormData?.totalDue,
        totalPaid: fetchedFormData?.totalPaid || 0
      });
      setNonInputVariables((prev) => ({
        ...prev,
        isPackageActivityBased: fetchedFormData?.activity === 1 ? true : false,
        noOfTravelers: fetchedFormData?.noOfTravellers || 1,
        noOfAdults: fetchedFormData?.noOfAdults || 1,
        noOfChilds: fetchedFormData?.noOfChilds || 0,
        noOfInfants: fetchedFormData?.noOfInfants || 0
      }));
      setValue('discountType', fetchedFormData?.isDiscountInPercentage ? 2 : 1);
      setValue('defaultMarkupType', (fetchedFormData?.isPackageDefaultMarkupInPercentage === true || fetchedFormData?.isPackageDefaultMarkupInPercentage === null) ? 2 : 1);
      setValue('currentMarkupType', (fetchedFormData?.isCurrentMarkUpBookingInPercentage === true || fetchedFormData?.isCurrentMarkUpBookingInPercentage === null) ? 2 : 1);

      const ageArray = [];
      for (let i = 0; i < fetchedFormData?.noOfChilds; i++) {
        ageArray?.push({ age: fetchedFormData?.childAges?.[i]?.childAge });
      }
      appendChildAge(ageArray);

      // if (fetchedFormData?.childAges.length > 0) {
      //   const ageArray = fetchedFormData?.childAges?.map((age) => ({
      //     age: age?.childAge
      //   }));
      //   appendChildAge(ageArray);
      // }
    }
  }, [fetchedFormData?.id, fetchedFormData?.tourInquiryId]);

  // Submit Function
  const onSubmit = handleSubmit((data) => {
    const adultListProcessed = [];

    data?.adultInformation?.forEach((adult) => {
      if (
        adult?.age ||
        adult?.emailAddress ||
        adult?.gender ||
        adult?.nidCardNumber ||
        adult?.mobileNumber ||
        adult?.name
      ) {
        const payloadAdult = {
          age: adult?.age,
          email: adult?.emailAddress,
          gender: adult?.gender || null,
          identityInformation: adult?.nidCardNumber,
          mobileNumber: adult?.mobileNumber,
          name: adult?.name
        };
        adultListProcessed?.push(payloadAdult);
      }
    });

    const childListProcessed = [];

    data?.childInformation?.forEach((child) => {
      if (
        child?.age ||
        child?.emailAddress ||
        child?.gender ||
        child?.nidCardNumber ||
        child?.mobileNumber ||
        child?.name
      ) {
        const payloadChild = {
          age: child?.age,
          email: child?.emailAddress,
          gender: child?.gender || null,
          identityInformation: child?.nidCardNumber,
          mobileNumber: child?.mobileNumber,
          name: child?.name
        };
        childListProcessed?.push(payloadChild);
      }
    });

    const infantListProcessed = [];

    data?.infantInformation?.forEach((infant) => {
      if (
        infant?.age ||
        infant?.emailAddress ||
        infant?.gender ||
        infant?.nidCardNumber ||
        infant?.mobileNumber ||
        infant?.name
      ) {
        const payloadChild = {
          age: infant?.age,
          email: infant?.emailAddress,
          gender: infant?.gender || null,
          identityInformation: infant?.nidCardNumber,
          mobileNumber: infant?.mobileNumber,
          name: infant?.name
        };
        infantListProcessed?.push(payloadChild);
      }
    });

    const travelerListProcessed = [
      ...adultListProcessed,
      ...childListProcessed,
      ...infantListProcessed
    ];

    const childPolicyListProcessed = data?.childPolicies?.map(
      (policy) => policy.value
    );

    let payload = {
      name: data?.bookingName,
      mobileNumber: data?.mobileNumber,
      bookingDate: dateFormatter(data?.bookingDate),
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
      audienceId: data?.packageFor,
      journeyDate: dateFormatter(data?.journeyDate),
      isHajjUmrahPackage: data?.isHajjUmrah,
      tourDescription: data?.tourDescription,
      packageBookingMethod: 1, // 1 for inquiry-based booking
      refundPolicyId: data?.refundPolicyId,
      otherPolicy: data?.otherPolicy,
      noOfTravellers: nonInputVariables?.noOfTravelers,
      travellerInformation: travelerListProcessed,
      noOfAdults: nonInputVariables?.noOfAdults,
      noOfChilds: nonInputVariables?.noOfChilds,
      noOfInfants: nonInputVariables?.noOfInfants,
      paymentInstruction: data?.paymentInstruction,
      remarks: data?.remarks,
      packageTotalCostPrice: data?.packageCostPrice,
      defaultMarkup: nonInputPaymentValues.defaultMarkup,
      currentMarkup: data?.currentMarkup,
      packageSalesPrice: data?.totalPackageSalesPrice,
      isDiscountInPercentage: discountType !== 1,
      isPackageDefaultMarkupInPercentage: fetchedFormData?.isPackageDefaultMarkupInPercentage,
      IsPackageCurrentMarkUpInPercentage: fetchedFormData?.isPackageCurrentMarkUpInPercentage,
      isCurrentMarkUpBookingInPercentage: parseInt(currentMarkupType) !== 1,
      discount: data?.discount,
      packageNetPrice:
        nonInputPaymentValues.totalPackageSalesPriceAfterDiscount,
      totalPaid: nonInputPaymentValues.totalPaid,
      totalDue: nonInputPaymentValues.totalDue,
      childPolicyIds: childPolicyListProcessed,
      bookingChildAge: data?.childAges?.map((childAge) => childAge?.age)
    };

    if (nonInputVariables?.isPackageActivityBased) {
      payload = {
        ...payload,
        activityDuration: data?.activityDuration,
        noOfNights: null,
        noOfDays: null
      };
      // Object.assign(payload, {
      //   activityDuration: data?.activityDuration,
      //   noOfNights: null,
      //   noOfDays: null
      // });
    } else {
      payload = {
        ...payload,
        activityDuration: null,
        noOfNights: data?.noOfNights,
        noOfDays: data?.noOfDays
      };
      // Object.assign(payload, {
      //   activityDuration: null,
      //   noOfNights: data?.noOfNights,
      //   noOfDays: data?.noOfDays
      // });
    }
    if (manualValidationCheck()) {
      if (bookingId) {
        payload = {
          ...payload,
          tourInquiryId: inquiryId,
          bookingId: bookingId
        };
        // Object.assign(payload, {
        //   tourInquiryId: inquiryId,
        //   bookingId: bookingId
        // });
        tourPutMutate(payload);
      } else if (inquiryId) {
        payload = { ...payload, tourInquiryId: inquiryId, bookingId: null };
        // Object.assign(payload, {
        //   tourInquiryId: inquiryId,
        //   bookingId: null
        // });
        tourPostMutate(payload);
      } else {
        tourPostMutate(payload);
      }
    }
  });

  const manualValidationCheck = () => {
    if (nonInputVariables?.noOfTravelers <= 0) {
      return false;
    }
    return true;
  };

  // package booking post
  const { mutate: tourPostMutate, isLoading: tourPostLoading } = useTourPost(
    `/tourBookings`,
    {
      onSuccess: () => {
        navigate(PACKAGE_BOOKING_CREATE);
      }
    }
  );

  // package booking put
  const { mutate: tourPutMutate, isLoading: tourPutLoading } = useTourPut(
    `/tourBookings`,
    {
      onSuccess: () => {
        navigate(PACKAGE_BOOKING_CREATE);
      }
    }
  );

  // Don't fetch package data initially, it already comes with booking or inquiry response
  // Or it will be blank for new form
  const [packageFetchId, setPackageFetchId] = useState(null);
  useTourQuery(
    [`single-package-for-package-booking-form-${packageFetchId}`],
    `/tourPackages/package-code/${packageFetchId}`,
    {
      enabled: packageFetchId !== null,
      onSuccess: (data) => {
        const modifiedData = {
          ...data,
          tourPackageId: data?.id
        };
        if (modifiedData.id) {
          delete modifiedData.id;
        }
        setTourPackageFormSection(modifiedData, setValue, trigger);
        setNonInputVariables((prev) => ({
          ...prev,
          isPackageActivityBased: data?.activity === 1 ? true : false
        }));
      }
    }
  );

  // this uses client-side react-select component search
  const [customPackage, setCustomPackage] = useState(null);
  const { data: packageDropdown } = useTourQuery(
    ['tour-packages'],
    '/tourPackages/package-code/active-all',
    {
      select: (data) => {
        const dropdownData = data?.map((tourPackage) => ({
          label: `${tourPackage?.packageName}, ${tourPackage?.tourCode}`,
          value: tourPackage?.tourCode,
          packageName: tourPackage?.packageName,
          packageId: tourPackage?.id
        }));
        // Appends new tourPackage data (if it doesn't already exist in the list)
        if (!fetchedFormData?.tourPackageId && fetchedFormData?.packageCode) {
          dropdownData?.push({
            label: fetchedFormData?.packageCode,
            value: fetchedFormData?.packageCode,
            packageName: fetchedFormData?.packageCode
          });
        }

        if (customPackage?.value) {
          dropdownData?.push(customPackage);
        }

        return dropdownData;
      }
    }
  );

  // this uses client-side react-select component search
  const [customLocation, setCustomLocation] = useState(null);
  const { data: locations } = useTourQuery(
    ['locations'],
    `/locations/locationDropdown`,
    {
      select: (data) => {
        const dropdownData = data?.map((location) => ({
          label: location?.displayName,
          value: location.id
        }));

        if (!fetchedFormData?.locationId && fetchedFormData?.inquiryLocation) {
          dropdownData?.push({
            label: fetchedFormData?.inquiryLocation,
            value: fetchedFormData?.inquiryLocation
          });
        }
        if (customLocation) {
          dropdownData?.push(customLocation);
        }

        return dropdownData;
      }
    }
  );

  // data for tour directions
  const [tourDirections, setTourDirections] = useState([]);
  useTourQuery(['tour-directions'], `/tourPackages/tourDirections`, {
    onSuccess: (data) => {
      const arr = data?.map((location) => ({
        id: location.name,
        name: location?.value
      }));
      setTourDirections(arr);
    }
  });

  // data for travel modes
  const [travelModes, setTravelModes] = useState([]);
  useTourQuery(['travel-modes'], `/tourPackages/travelModes`, {
    onSuccess: (data) => {
      const arr = data?.map((location) => ({
        id: location.name,
        name: location?.value
      }));
      setTravelModes(arr);
    }
  });

  // data for travel modes
  const [packageModes, setPackageModes] = useState([]);
  useTourQuery(['package-modes'], `/tourPackages/packageModes`, {
    onSuccess: (data) => {
      const arr = data?.map((packageMode) => ({
        id: packageMode.name,
        name: packageMode?.displayName
      }));
      setPackageModes(arr);
    }
  });

  // data for audiences / 'Package For'
  const [audiences, setAudiences] = useState([]);
  useTourQuery(['package-for-audiences'], `/tourPackages/audience/active-all`, {
    onSuccess: (data) => {
      const arr = data?.map((audience) => ({
        id: audience.id,
        name: audience?.audienceName
      }));
      setAudiences(arr);
    }
  });

  const [genders, setGenders] = useState([]);
  useTourQuery(['tour-genders'], `/tourBookings/gender/list`, {
    onSuccess: (data) => {
      const arr = data?.map((gender) => ({
        id: gender.value,
        name: gender?.type
      }));
      setGenders(arr);
    }
  });

  // data for child policy dropdown
  const [refundPolicyDropdown, setRefundPolicyDropdown] = useState([]);
  useTourQuery(['refund-policy'], '/refundPolicies/active-all', {
    onSuccess: (data) => {
      const refundPolicyFormatted = data?.map((policy) => ({
        id: policy?.id,
        name: policy?.policyTitle
      }));
      setRefundPolicyDropdown(refundPolicyFormatted);
    }
  });

  // data for child policy dropdown
  const [childPolicyDropdown, setChildPolicyDropdown] = useState([]);
  useTourQuery(['child-policies'], '/childPolicies/active-all', {
    onSuccess: (data) => {
      const childPoliciesFormatted = data?.map((policy) => ({
        label: policy?.policyTitle,
        value: policy?.id
      }));
      setChildPolicyDropdown(childPoliciesFormatted);
    }
  });

  /**
   * Number of travelers
   */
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

  const refillHandlerForUpdateMode = () => {
    setPackageBookingForm(fetchedFormData, setValue);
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
    const currentTipIndex =
      childInformation?.length +
      infantInformation?.length +
      adultInformation?.length;
    if (currentTipIndex < nonInputVariables?.noOfTravelers) {
      if (childInformation?.length < nonInputVariables?.noOfChilds) {
        appendChild(
          fetchedFormData?.travellerInformation?.[currentTipIndex] || {},
          { shouldFocus: false }
        );
        // handleChildAddRemove();
      } else if (infantInformation?.length < nonInputVariables?.noOfInfants) {
        appendInfant(
          fetchedFormData?.travellerInformation?.[currentTipIndex] || {},
          { shouldFocus: false }
        );
      } else if (adultInformation?.length < nonInputVariables?.noOfAdults) {
        appendAdult(
          fetchedFormData?.travellerInformation?.[currentTipIndex] || {},
          { shouldFocus: false }
        );
      }
    }
  };

  // const formWatch = useWatch({ control });

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Booking Customer Info</h4>
        </div>
        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-xl-6">
                <AppInput
                  isRequired
                  name="bookingName"
                  label="Booking Name"
                  placeholder="Name here"
                  register={register}
                  errors={errors}
                />
                <AppInput
                  isRequired
                  name="bookingEmail"
                  label="Booking Email"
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
                />
              </div>
              <div className="col-xl-6">
                <TourDateInput
                  isRequired
                  name="bookingDate"
                  label="Booking Date"
                  register={register}
                  errors={errors}
                />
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
        <div className="card-header">
          <h4 className="card-title">Booking Information</h4>
          <div className="text-nowrap d-flex align-items-center gap-3">
            <label
              className="col-form-label user-select-none"
              htmlFor="isHajjUmrah">
              Is Hajj/Umrah
            </label>
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                id="isHajjUmrah"
                {...register('isHajjUmrah')}
              />
            </div>
          </div>
        </div>
        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-xl-6">
                {fetchedFormData?.packageCode ? (
                  <AppTourReadonlyInput
                    data={tourCode}
                    label="Tour Code"
                    isRequired
                    dimmed
                  />
                ) : (
                  <SearchableCreatableSelect
                    onChange={(e) => {
                      setSelectedPackage && setSelectedPackage(e);
                      if (!e) {
                        // when clear (x) button clicked
                        resetTourPackageFormFields(resetField);
                        setValue('tourPackageId', null); // manually clear it
                      } else {
                        if (e?.__isNew__) {
                          // on custom select/create
                          Object.assign(e, {
                            packageId: null,
                            packageName: e?.value,
                            label: `${e?.value}, ${e?.value}`
                          });

                          // set the custom package in the dropdown
                          setValue('tourPackageId', e?.packageId);
                          setValue('tourCode', e?.value);

                          // clear the rest of the tour package related fields
                          resetTourPackageFormFields(resetField);

                          // this adds custom package to the package dropdown
                          setCustomPackage(e);
                        } else {
                          // on regular select (non-custom)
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
                      }
                    }}
                    fieldName="tourCode"
                    label="Tour Code"
                    items={packageDropdown}
                    isRequired
                    control={control}
                  />
                )}

                {fetchedFormData?.locationId ? (
                  <AppTourReadonlyInput
                    data={inquiryLocation}
                    label="Tour Location"
                    isRequired
                    dimmed
                  />
                ) : (
                  <SearchableCreatableSelect
                    onChange={(e) => {
                      if (e?.__isNew__) {
                        setCustomLocation(e);
                      }
                      setValue('inquiryLocation', e?.label);
                    }}
                    fieldName="tourLocation"
                    label="Tour Location"
                    items={locations}
                    isRequired
                    control={control}
                  />
                )}

                <AppSelectControlled
                  items={travelModes}
                  name="travelMode"
                  label="Travel Mode"
                  placeholder="Select travel mode"
                  isRequired
                  control={control}
                />

                <AppSelectControlled
                  items={audiences}
                  name="packageFor"
                  label="Package For"
                  placeholder="Select audience"
                  isRequired
                  control={control}
                />
                {!nonInputVariables?.isPackageActivityBased ? (
                  <AppInput
                    name="noOfNights"
                    label="No. of Nights"
                    placeholder="Enter the number of nights"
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

                {nonInputVariables?.isPackageActivityBased ? (
                  <AppInput
                    name="activityDuration"
                    label="Activity Duration"
                    placeholder="Enter the activity duration"
                    isRequired
                    register={register}
                    errors={errors}
                  />
                ) : null}
              </div>
              <div className="col-lg-6">
                <AppInput
                  name="tourName"
                  label="Tour Name"
                  placeholder="Enter tour name"
                  isRequired
                  register={register}
                  errors={errors}
                />

                <AppSelectControlled
                  items={tourDirections}
                  name="tourDirection"
                  label="Tour Direction"
                  placeholder="Select tour direction"
                  isRequired
                  control={control}
                />

                <TourDateInput
                  name="journeyDate"
                  label="Journey Date"
                  placeholder="Enter journey date"
                  onChange={() => trigger('bookingDate')}
                  min={dateFormatter(new Date())}
                  isRequired
                  register={register}
                  errors={errors}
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

                {!nonInputVariables?.isPackageActivityBased ? (
                  <AppInput
                    disabled
                    name="noOfDays"
                    label="No. of Days"
                    placeholder="Enter the number of days"
                    isRequired
                    register={register}
                    errors={errors}
                  />
                ) : null}
              </div>
              <div className="col-xl-12">
                <AppTextarea
                  name="tourDescription"
                  label="Tour Description"
                  placeholder="Enter tour description"
                  rows={5}
                  isRequired
                  twoColumns
                  control={control}
                />

                <AppInput
                  name="paymentInstruction"
                  label="Payment Instruction"
                  placeholder="Enter payment instruction"
                  twoColumns
                  register={register}
                  errors={errors}
                />

                <AppInput
                  name="remarks"
                  label="Remarks"
                  placeholder="Enter remarks"
                  twoColumns
                  register={register}
                  errors={errors}
                />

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
                    {errors && (
                      <p className="text-danger m-0">
                        {
                          errors?.['childAges']?.find(
                            (v) => v?.['age']?.message
                          )?.['age']?.message
                        }
                      </p>
                    )}
                    {travelerAddPanelOpenStatus && (
                      <div className="form-validation mt-4">
                        <div className="row fs-5">
                          <div className="col-xl-12 d-flex justify-content-between">
                            <label>Adult (Age above 12 years)</label>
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
                              <label>Child (Age below 12 years)</label>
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
                                style={{ fontSize: '14px' }}>
                                Select age of child
                              </p>
                            )}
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
                              <label>Infant</label>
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
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">Travelers Information</h4>
          <div className="form-check form-switch">
            <input
              defaultChecked={travelerInfoPanelOpenStatus}
              className="form-check-input"
              type="checkbox"
              role="switch"
              onChange={() => setTravelerInfoPanelOpenStatus((prev) => !prev)}
            />
          </div>
        </div>

        {adults.map((traveler, index) => (
          <Fragment key={traveler.id}>
            {index !== 0 && <hr />}
            <div className="card-body">
              <div className="d-flex justify-content-end align-items-center pb-4">
                <button
                  type="button"
                  className="btn btn-danger shadow btn-xs sharp"
                  onClick={() => removeAdult(index)}>
                  <i className="fa fa-trash"></i>
                </button>
              </div>

              <div className="form-validation">
                <div className="row">
                  <div className="col-xl-6">
                    <AppArrayInput
                      fieldName="adultInformation"
                      indexNumber={index}
                      propertyName="name"
                      label="Name"
                      placeholder="Traveler name here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="adultInformation"
                      indexNumber={index}
                      propertyName="mobileNumber"
                      label="Mobile Number"
                      placeholder="Traveler mobile number here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="adultInformation"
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
                      fieldName="adultInformation"
                      indexNumber={index}
                      propertyName="age"
                      label="Age"
                      placeholder="Traveler age here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="adultInformation"
                      indexNumber={index}
                      propertyName="nidCardNumber"
                      label="NID Card Number"
                      placeholder="Traveler NID card number here"
                      register={register}
                      errors={errors}
                    />
                    <AppSelectControlled
                      name={`adultInformation.${index}.gender`}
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
        {adultInformation?.length > 0 && childInformation?.length > 0 && <hr />}
        {children.map((traveler, index) => (
          <Fragment key={traveler.id}>
            {index !== 0 && <hr />}
            <div className="card-body">
              <div className="d-flex justify-content-end align-items-center pb-4">
                <button
                  type="button"
                  className="btn btn-danger shadow btn-xs sharp"
                  onClick={() => removeChild(index)}>
                  <i className="fa fa-trash"></i>
                </button>
              </div>

              <div className="form-validation">
                <div className="row">
                  <div className="col-xl-6">
                    <AppArrayInput
                      fieldName="childInformation"
                      indexNumber={index}
                      propertyName="name"
                      label="Name"
                      placeholder="Traveler name here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="childInformation"
                      indexNumber={index}
                      propertyName="mobileNumber"
                      label="Mobile Number"
                      placeholder="Traveler mobile number here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="childInformation"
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
                      fieldName="childInformation"
                      indexNumber={index}
                      propertyName="age"
                      label="Age"
                      placeholder="Traveler age here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="childInformation"
                      indexNumber={index}
                      propertyName="nidCardNumber"
                      label="NID Card Number"
                      placeholder="Traveler NID card number here"
                      register={register}
                      errors={errors}
                    />
                    <AppSelectControlled
                      name={`childInformation.${index}.gender`}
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
        {childInformation?.length > 0 && infantInformation?.length > 0 && (
          <hr />
        )}
        {infants.map((traveler, index) => (
          <Fragment key={traveler.id}>
            {index !== 0 && <hr />}
            <div className="card-body">
              <div className="d-flex justify-content-end align-items-center pb-4">
                <button
                  type="button"
                  className="btn btn-danger shadow btn-xs sharp"
                  onClick={() => removeInfant(index)}>
                  <i className="fa fa-trash"></i>
                </button>
              </div>

              <div className="form-validation">
                <div className="row">
                  <div className="col-xl-6">
                    <AppArrayInput
                      fieldName="infantInformation"
                      indexNumber={index}
                      propertyName="name"
                      label="Name"
                      placeholder="Traveler name here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="infantInformation"
                      indexNumber={index}
                      propertyName="mobileNumber"
                      label="Mobile Number"
                      placeholder="Traveler mobile number here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="infantInformation"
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
                      fieldName="infantInformation"
                      indexNumber={index}
                      propertyName="age"
                      label="Age"
                      placeholder="Traveler age here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="infantInformation"
                      indexNumber={index}
                      propertyName="nidCardNumber"
                      label="NID Card Number"
                      placeholder="Traveler NID card number here"
                      register={register}
                      errors={errors}
                    />
                    <AppSelectControlled
                      name={`infantInformation.${index}.gender`}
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

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Booking Policy</h4>
        </div>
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
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor={'childPolicies'}>
                    Child Policy
                  </label>
                  <div className="col-lg-6">
                    <Controller
                      control={control}
                      name="childPolicies"
                      render={({ field, fieldState }) => (
                        <>
                          <Select
                            isMulti
                            inputId={field.name}
                            {...field}
                            value={field.value ? field.value : []}
                            options={childPolicyDropdown}
                            styles={reactSelectStyles}
                            components={{
                              IndicatorSeparator: () => null
                            }}
                            isClearable
                          />
                          {fieldState?.error && (
                            <p className="text-danger m-0">
                              {fieldState?.error?.message}
                            </p>
                          )}
                        </>
                      )}
                    />
                  </div>
                </div>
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

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Payment Details</h4>
        </div>
        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-md-12 col-lg-10 offset-lg-1 col-xl-9 offset-xl-2 d-flex flex-column align-items-end">
                <div className="col-12">
                  <TourSmallTextDisplay
                    name="perPersonCostPrice"
                    label="Per Person Cost Price :"
                    value={nonInputPaymentValues.perPersonCostPrice?.toFixed(2)}
                    currency="BDT"
                    isRequired
                    register={register}
                    errors={errors}
                  />

                  <TourSmallInput
                    name="packageCostPrice"
                    label="Package Cost Price :"
                    currency="BDT"
                    isRequired
                    register={register}
                    errors={errors}
                  />

                  {/*<TourSmallTextDisplay*/}
                  {/*  name="defaultMarkup"*/}
                  {/*  label="Default Markup% :"*/}
                  {/*  value={nonInputPaymentValues.defaultMarkup?.toFixed(2)}*/}
                  {/*  appendix="%"*/}
                  {/*  register={register}*/}
                  {/*  errors={errors}*/}
                  {/*/>*/}

                  <div className="form-group row mb-2">
                    <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                      <label
                          htmlFor="defaultMarkup"
                          className="mb-0 d-flex align-items-center gap-3">
                        Default Markup :
                        <Controller
                            control={control}
                            name="defaultMarkupType"
                            render={({ field }) => {
                              return (
                                  <div className="d-flex flex-column flex-md-row gap-2">
                                    <div className="d-flex gap-2 align-items-center">
                                      <input
                                          type="radio"
                                          id="amount"
                                          checked={parseInt(defaultMarkupType) === 1}
                                          {...field}
                                          disabled={true}
                                          value={1}
                                      />
                                      <label
                                          className={`mb-0 ${
                                              parseInt(defaultMarkupType) === 1
                                                  ? 'fw-bold'
                                                  : ''
                                          }`}
                                          style={
                                            parseInt(defaultMarkupType) === 1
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
                                          checked={parseInt(defaultMarkupType) === 2}
                                          {...field}
                                          disabled={true}
                                          value={2}
                                      />
                                      <label
                                          className={`mb-0 ${
                                              parseInt(defaultMarkupType) === 2
                                                  ? 'fw-bold'
                                                  : ''
                                          }`}
                                          style={
                                            parseInt(defaultMarkupType) === 2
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
                            type="text"
                            className="form-control"
                            value={nonInputPaymentValues.defaultMarkup?.toFixed(2)}
                            id="defaultMarkup"
                            {...register('defaultMarkup')}
                            readOnly={true}
                            style={{ textAlign: 'right' }}
                        />
                        {parseInt(defaultMarkupType) === 1 ? (
                            <strong className="text-end" style={{ width: '5ch' }}>
                              BDT
                            </strong>
                        ) : (
                            <strong className="text-end" style={{ width: '5ch' }}>
                              %
                            </strong>
                        )}
                      </div>
                    </div>
                  </div>

                  <TourSmallTextDisplay
                    name="packagePriceAfterDefaultMarkup"
                    label="Package Price (Default Markup) :"
                    value={nonInputPaymentValues.packagePriceAfterDefaultMarkup?.toFixed(
                      2
                    )}
                    currency="BDT"
                    register={register}
                    errors={errors}
                  />

                  {/*<TourSmallInput*/}
                  {/*  name="currentMarkup"*/}
                  {/*  label="Current Markup :"*/}
                  {/*  appendix="%"*/}
                  {/*  register={register}*/}
                  {/*  errors={errors}*/}
                  {/*/>*/}

                  <div className="form-group row mb-2">
                    <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                      <label
                          htmlFor="discount"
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
                                          id="amount"
                                          checked={parseInt(currentMarkupType) === 1}
                                          {...field}
                                          onChange={(e) => {
                                            field.onChange(e);
                                            trigger('currentMarkup');
                                          }}
                                          value={1}
                                      />
                                      <label
                                          className={`mb-0 ${
                                              parseInt(currentMarkupType) === 1
                                                  ? 'fw-bold'
                                                  : ''
                                          }`}
                                          style={
                                            parseInt(currentMarkupType) === 1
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
                                          checked={parseInt(currentMarkupType) === 2}
                                          {...field}
                                          onChange={(e) => {
                                            field.onChange(e);
                                            trigger('currentMarkup');
                                          }}
                                          value={2}
                                      />
                                      <label
                                          className={`mb-0 ${
                                              parseInt(currentMarkupType) === 2
                                                  ? 'fw-bold'
                                                  : ''
                                          }`}
                                          style={
                                            parseInt(currentMarkupType) === 2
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
                            type="text"
                            className="form-control"
                            id="currentMarkup"
                            {...register('currentMarkup')}
                            style={{ textAlign: 'right' }}
                        />
                        {parseInt(currentMarkupType) === 1 ? (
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
                                    checked={parseInt(discountType) === 1}
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(e);
                                      trigger('discount');
                                    }}
                                    value={1}
                                  />
                                  <label
                                    className={`mb-0 ${
                                      parseInt(discountType) === 1
                                        ? 'fw-bold'
                                        : ''
                                    }`}
                                    style={
                                      parseInt(discountType) === 1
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
                                    checked={parseInt(discountType) === 2}
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(e);
                                      trigger('discount');
                                    }}
                                    value={2}
                                  />
                                  <label
                                    className={`mb-0 ${
                                      parseInt(discountType) === 2
                                        ? 'fw-bold'
                                        : ''
                                    }`}
                                    style={
                                      parseInt(discountType) === 2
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
                          type="text"
                          className="form-control"
                          id="discount"
                          {...register('discount')}
                          style={{ textAlign: 'right' }}
                        />
                        {parseInt(discountType) === 1 ? (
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
                          {errors?.['discount']?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <TourSmallTextDisplay
                    label="Total Package Sales Price after discount :"
                    name="totalPackageSalesPriceAfterDiscount"
                    value={nonInputPaymentValues.totalPackageSalesPriceAfterDiscount?.toFixed(
                      2
                    )}
                    currency="BDT"
                    register={register}
                    errors={errors}
                  />
                </div>

                <hr className="w-100" />

                <div className="col-12">
                  <TourSmallTextDisplay
                    name="totalPaid"
                    label="Total Paid :"
                    value={nonInputPaymentValues.totalPaid?.toFixed(2)}
                    currency="BDT"
                    register={register}
                    errors={errors}
                  />

                  <TourSmallTextDisplay
                    name="totalDue"
                    label="Total Due :"
                    value={nonInputPaymentValues.totalDue?.toFixed(2)}
                    currency="BDT"
                    register={register}
                    errors={errors}
                  />
                </div>

                <div className="col-12 mt-3">
                  <div className="form-group mb-3 row gap-2">
                    <div className="d-flex justify-content-end gap-1">
                      {/* Buttons for testing --> */}
                      {/* <button
                        type="button"
                        className="btn btn-success"
                        onClick={() => {
                          // console.log('Form');
                          // console.log(formWatch);
                          console.log('Form Errors');
                          console.log(errors);
                        }}>
                        Test Status
                      </button>
                      <button
                        type="button"
                        className="btn btn-warning me-5"
                        onClick={() => {
                          resetForm();
                        }}>
                        Test Reset
                      </button> */}
                      {/* <-- Buttons for testing */}

                      <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ backgroundColor: '#362465' }}
                        onClick={() => setShowZeroTravelerError(true)}
                        disabled={tourPostLoading || tourPutLoading}>
                        {bookingId
                          ? tourPutLoading
                            ? 'Updating...'
                            : 'Update'
                          : tourPostLoading
                          ? 'Saving...'
                          : 'Save'}
                      </button>

                      {bookingId ? (
                        <>
                          <button
                            type="button"
                            onClick={refillHandlerForUpdateMode}
                            className="btn btn-info">
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(PACKAGE_BOOKING_CREATE)}
                            className="btn btn-danger">
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate(PACKAGE_BOOKING_CREATE)}
                          className="btn btn-danger">
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* <DevTool control={control} placement="bottom-left" /> */}
    </form>
  );
};


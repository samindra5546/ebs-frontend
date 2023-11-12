import React, { Fragment, useEffect, useState } from 'react';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';

import { DevTool } from '@hookform/devtools';
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Select from 'react-select';
import { AppDateInput } from '../../../admin/Components/Common/FormComponents';
import { AppInput } from '../../../admin/Components/Common/FormComponents/AppInput';
import { dateFormatter } from '../../../utils/dateFormatter';
import { useDebounce } from '../../hooks/useDebounce';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import { AppArrayInput } from '../common/app-array-input.component';
import { AppSelectControlled } from '../common/app-select-controlled.component';
import { AppTextarea } from '../common/app-textarea.component';
import { AppTourReadonlyInput } from '../common/app-tour-readonly-input.component';
import { SearchableCreatableSelect } from '../common/searchable-creatable-select.component';
import {
  SearchableSelect,
  reactSelectStyles
} from '../common/searchable-select.component';
import {
  getAdultsArray,
  getChildrenArray,
  getPackageBookingFormSchema,
  packageBookingFormDefaultValues,
  resetFormFields,
  setPackageBookingForm
} from './package-booking-form-state';
import { childAges } from './staticData/staticData';
import { TourSmallCounter } from './tour-small-counter.component';
import { TourSmallInput } from './tour-small-input.component';
import { TourSmallTextDisplay } from './tour-small-text-display.component';
import MyJoditEditor from '../hook-form-components/MyJoditEditor';

const PackageBooking = () => {
  // This state is used to store the whole booking form data
  // This data will be used to populate the form when doing update refill, after resetting the form in the update mode
  const [bookingFormState, setBookingFormState] = useState({});

  const [searchParams, setSearchParams] = useSearchParams();
  const inquiryIdSearchParamValue = searchParams.get('inquiryId');
  const [inquiryType, setInquiryType] = useState(); // 1 = General, 2 = Tour Spesific
  const bookingIdSearchParamValue = searchParams.get('bookingId');

  /**
   * When the form has data
   * clicking 'Package Booking' navbar menu doesn't clear the form fields
   * The following code clears them
   */
  useEffect(() => {
    if (!inquiryIdSearchParamValue && !bookingIdSearchParamValue) {
      fullReset();
    }
  }, [inquiryIdSearchParamValue, bookingIdSearchParamValue]);

  const location = useLocation();
  const inquiryInfoFromListPage = location?.state;
  useEffect(() => {
    if (inquiryInfoFromListPage) {
      setInquiryType(inquiryInfoFromListPage?.inquiryType);
    }
  }, [inquiryInfoFromListPage]);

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

  const {
    control,
    handleSubmit,
    reset: resetForm,
    setValue,
    watch,
    clearErrors,
    register,
    unregister,
    resetField,
    getValues,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(getPackageBookingFormSchema()),
    defaultValues: packageBookingFormDefaultValues
  });

  const nonInputVariablesInitial = {
    isPackageActivityBased: false,
    noOfTravelers: 0,
    noOfAdults: 0,
    noOfChilds: 0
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

  const [nonInputPaymentValues, setNonInputPaymentValues] = useState({
    perPersonCostPrice: null,
    defaultMarkup: null,
    packagePriceAfterDefaultMarkup: null,
    totalPackageSalesPriceAfterDiscount: null,
    totalPaid: 0,
    totalDue: null
  });

  const [
    packageCostPrice,
    currentMarkup,
    totalPackageSalesPrice,
    discount,
    tourCode,
    inquiryLocation,
    otherPolicy
  ] = watch([
    'packageCostPrice',
    'currentMarkup',
    'totalPackageSalesPrice',
    'discount',
    'tourCode',
    'inquiryLocation',
    'otherPolicy'
  ]);

  // Setting active tour location to show
  const [discountType, setDiscountType] = useState(1); // 1 = Amount, 2 = Percentage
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
      calculatedTotalPackageSalesPrice =
        packageCostPriceNumeric +
        packageCostPriceNumeric * (currentMarkupNumeric / 100);
    } else {
      calculatedTotalPackageSalesPrice =
        packageCostPriceNumeric +
        packageCostPriceNumeric * (defaultMarkupNumeric / 100);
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
  }, [packageCostPrice, currentMarkup, nonInputPaymentValues.defaultMarkup]);

  useEffect(() => {
    // total package sales price after discount
    // discountedTotal is totalPackageSalesPriceAfterDiscount
    const totalPackageSalesPriceNumeric = parseFloat(totalPackageSalesPrice);
    const discountNumeric = parseFloat(discount);
    const totalPaidNumeric = parseFloat(nonInputPaymentValues.totalPaid);

    let discountedTotal = totalPackageSalesPriceNumeric;
    if (discountNumeric) {
      if (discountType === 1) {
        discountedTotal = totalPackageSalesPriceNumeric - discountNumeric;
      } else if (discountType === 2) {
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

  const [travelerAddPanelOpenStatus, setTravelerAddPanelOpenStatus] =
    useState(false);
  const [travelerInfoPanelOpenStatus, setTravelerInfoPanelOpenStatus] =
    useState(false);
  const formWatch = useWatch({ control });

  // This sets data to the form based on the inquiry/booking response
  const bookingFormSetValues = (data) => {
    setBookingFormState(data);
    setPackageBookingForm(data, setValue, appendAdult, appendChild);
    setNonInputPaymentValues({
      perPersonCostPrice: data?.perPersonCost,
      defaultMarkup: data?.defaultMarkup,
      totalPackageSalesPriceAfterDiscount: data?.packageNetPrice,
      totalDue: data?.totalDue,
      totalPaid: data?.totalPaid || 0
    });
    setNonInputVariables((prev) => ({
      ...prev,
      isPackageActivityBased: data?.activity === 1 ? true : false,
      noOfTravelers: data?.noOfTravellers,
      noOfAdults: data?.noOfAdults,
      noOfChilds: data?.noOfChilds
    }));
  };

  // this is invoked by query parameter "inquiryId"
  // fetches booking data by inquiry id
  // this response data has to be the same format as fetched by bookingId
  const [childAgesFromInquiry, setChildAgesFromInquiry] = useState([]);
  const { data: inquiryIdBasedBookingData } = useTourQuery(
    ['booking-form-data', inquiryIdSearchParamValue],
    `/tourInquiries/${inquiryIdSearchParamValue}`,
    {
      onSuccess: (data) => {
        if (data?.inquiryNumber && data?.tourInquiryId) {
          setValue('inquiryId', data?.tourInquiryId);
        }
        bookingFormSetValues(data);
        setChildAgesFromInquiry(data?.childAges);
        setInquiryType(data?.inquiryType);
      },
      onError: () => {
        fullReset();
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
        bookingFormSetValues(data);
        setDiscountType(data?.isDiscountInPercentage ? 2 : 1);
      },
      onError: () => {
        fullReset();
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

  // sets value to the bookingId or inquiryId input field
  // when finds these data in the query parameter
  // useEffect(() => {
  //   if (bookingIdSearchParamValue) {
  //     setValue('bookingId', parseInt(bookingIdSearchParamValue));
  //   }
  //   if (inquiryIdSearchParamValue) {
  //     setValue('inquiryId', parseInt(inquiryIdSearchParamValue));
  //   }
  // }, [bookingIdSearchParamValue, inquiryIdSearchParamValue]);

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

    const travelerListProcessed = [
      ...adultListProcessed,
      ...childListProcessed
    ];

    const childPolicyListProcessed = data?.childPolicies?.map(
      (policy) => policy.value
    );
    const childAgesProcessed = data?.childInformation?.map(
      (child) => child.age
    );

    const payload = {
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
      paymentInstruction: data?.paymentInstruction,
      remarks: data?.remarks,
      packageTotalCostPrice: data?.packageCostPrice,
      defaultMarkup: nonInputPaymentValues.defaultMarkup,
      currentMarkup: data?.currentMarkup,
      packageSalesPrice: data?.totalPackageSalesPrice,
      isDiscountInPercentage: discountType !== 1,
      discount: data?.discount,
      packageNetPrice:
        nonInputPaymentValues.totalPackageSalesPriceAfterDiscount,
      totalPaid: nonInputPaymentValues.totalPaid,
      totalDue: nonInputPaymentValues.totalDue,
      childPolicyIds: childPolicyListProcessed,
      bookingChildAge: childAgesProcessed
    };

    if (nonInputVariables?.isPackageActivityBased) {
      Object.assign(payload, {
        activityDuration: data?.activityDuration,
        noOfNights: null,
        noOfDays: null
      });
    } else {
      Object.assign(payload, {
        activityDuration: null,
        noOfNights: data?.noOfNights,
        noOfDays: data?.noOfDays
      });
    }

    if (manualValidationCheck()) {
      if (bookingIdSearchParamValue) {
        Object.assign(payload, {
          tourInquiryId: data?.inquiryId,
          bookingId: data?.bookingId
        });
        tourPutMutate(payload);
      } else if (inquiryIdSearchParamValue) {
        Object.assign(payload, {
          tourInquiryId: data?.inquiryId,
          bookingId: null
        });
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
        commonReset();
        setSearchParams((params) => params.delete('inquiryId'));
        setSearchParams((params) => params.delete('bookingId'));
      }
    }
  );

  // package booking put
  const { mutate: tourPutMutate, isLoading: tourPutLoading } = useTourPut(
    `/tourBookings`,
    {
      onSuccess: () => {
        setUpdateMode(false);
        commonReset();
        setSearchParams((params) => params.delete('bookingId'));
        setSearchParams((params) => params.delete('inquiryId'));
      }
    }
  );

  // Don't fetch package data initially, it already comes with booking or inquiry response
  // Or it will be blank for new form
  const [packageFetchId, setPackageFetchId] = useState(null);
  useTourQuery(
    [`single-package-for-package-booking-form ${packageFetchId}`],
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
        setPackageBookingForm(modifiedData, setValue, appendAdult, appendChild);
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
          packageId: tourPackage?.id
        }));
        // Appends new tourPackage data (if it doesn't already exist in the list)
        if (
          !inquiryIdBasedBookingData?.tourPackageId &&
          inquiryIdBasedBookingData?.packageCode
        ) {
          dropdownData?.push({
            label: inquiryIdBasedBookingData?.packageCode,
            value: inquiryIdBasedBookingData?.packageCode
          });
        }
        if (
          !bookingIdBasedBookingData?.tourPackageId &&
          bookingIdBasedBookingData?.packageCode
        ) {
          dropdownData?.push({
            label: bookingIdBasedBookingData?.packageCode,
            value: bookingIdBasedBookingData?.packageCode
          });
        }

        if (customPackage) {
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

        if (
          !inquiryIdBasedBookingData?.locationId &&
          inquiryIdBasedBookingData?.inquiryLocation
        ) {
          dropdownData?.push({
            label: inquiryIdBasedBookingData?.inquiryLocation,
            value: inquiryIdBasedBookingData?.inquiryLocation
          });
        }
        if (
          !bookingIdBasedBookingData?.locationId &&
          bookingIdBasedBookingData?.inquiryLocation
        ) {
          dropdownData?.push({
            label: bookingIdBasedBookingData?.inquiryLocation,
            value: bookingIdBasedBookingData?.inquiryLocation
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
    // setValue(
    //   'noOfTravelers',
    //   formWatch?.adultInformation?.length + formWatch?.childInformation?.length,
    //   { shouldValidate: true }
    // );
    setNonInputVariables((prev) => ({
      ...prev,
      noOfTravelers:
        nonInputVariables?.noOfChilds + nonInputVariables?.noOfAdults
    }));
  }, [nonInputVariables?.noOfChilds, nonInputVariables?.noOfAdults]);

  /**
   * Reset Handlers
   */
  const [updateMode, setUpdateMode] = useState(false);
  useEffect(() => {
    if (bookingIdSearchParamValue) {
      setUpdateMode(true);
    }
  }, [bookingIdSearchParamValue]);

  const allStatesReset = () => {
    setBookingFormState({});
    setCustomLocation({});
    setCustomPackage({});
    setDiscountType(1);
    setInquiryType(null);
    setNonInputPaymentValues({});
    setNonInputVariables(nonInputVariablesInitial);
    setPackageFetchId(null);
    setShowZeroTravelerError(false);
    setTourBookingSearchTerm('');
    setTourInquirySearchTerm('');
    setTravelerAddPanelOpenStatus(false);
    setTravelerInfoPanelOpenStatus(false);
    setUpdateMode(false);
  };

  const commonReset = () => {
    resetForm();
    allStatesReset();
    // setNonInputVariables(nonInputVariablesInitial);
    // setNonInputPaymentValues({});
    // setBookingFormState({});
  };

  const fullReset = () => {
    commonReset();
    setSearchParams((params) => params.delete('inquiryId'));
    setSearchParams((params) => params.delete('bookingId'));
  };

  // const resetHandlerForAddMode = () => {
  //   commonReset();
  //   setSearchParams((params) => params.delete('inquiryId'));
  // };

  const refillHandlerForUpdateMode = () => {
    setPackageBookingForm(bookingFormState, setValue, appendAdult, appendChild);
  };

  // const cancelHandlerForUpdateMode = () => {
  //   // setUpdateMode(false);
  //   commonReset();
  //   setSearchParams((params) => params.delete('bookingId'));
  // };

  // Child-age add/remove
  const handleChildAddRemove = () => {
    // we get this length before the input is added to the array
    // so this is not real-time
    const childArrayLength = formWatch?.childInformation?.length;
    setValue(
      `childInformation.[${childArrayLength}].age`,
      childAgesFromInquiry?.[childArrayLength]?.childAge
    );
  };
  return (
    <div>
      <PageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

      <div className="d-flex justify-content-between my-4">
        <h4 className="fs-2">Package Booking</h4>
        <Link
          style={{
            backgroundColor: '#EAE0FF',
            height: '2.5rem',
            width: '8rem',
            fontSize: '0.8rem',
            border: '2px solid #362465',
            borderRadius: '5px',
            pointerEvents:
              inquiryIdSearchParamValue || bookingIdSearchParamValue
                ? 'auto'
                : 'none'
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
      </div>

      <form onSubmit={onSubmit}>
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
                        params.delete('bookingId');
                        if (val) {
                          params.set('inquiryId', val?.value);
                        } else {
                          // params.delete('inquiryId');
                          // cancelHandlerForUpdateMode();
                          // clear (x) button is clicked
                          fullReset();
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
                        params.delete('inquiryId');
                        if (val) {
                          params.set('bookingId', val?.value);
                        } else {
                          // cancelHandlerForUpdateMode();
                          // clear (x) button is clicked
                          fullReset();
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
                  <AppDateInput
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
                  {bookingFormState?.packageCode ? (
                    <AppTourReadonlyInput
                      data={tourCode}
                      label="Tour Code"
                      isRequired
                      dimmed
                    />
                  ) : (
                    <SearchableCreatableSelect
                      onChange={(e) => {
                        if (!e) {
                          const fieldsToReset = [
                            'tourPackageId',
                            'tourCode',

                            'tourLocation',
                            'inquiryLocation',

                            'travelMode',
                            'packageFor',
                            'noOfNights',
                            'activityDuration',

                            'tourName',
                            'tourDirection',
                            'packageMode',
                            'noOfDays',

                            'tourDescription',
                            'paymentInstruction',
                            'remarks'
                          ];

                          resetFormFields(fieldsToReset, resetField);
                        } else {
                          if (e?.__isNew__) {
                            setCustomPackage(e);
                          }
                          setValue('tourPackageId', e?.packageId);
                          if (e?.packageId) {
                            // this if check is for not calling api for custom packages (with no id)
                            setPackageFetchId(e?.packageId);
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

                  {bookingFormState?.locationId ? (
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

                  <AppDateInput
                    name="journeyDate"
                    label="Journey Date"
                    placeholder="Enter journey date"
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
                    <div className="col-lg-9">
                      <div
                        className="form-control d-flex align-items-center user-select-none justify-content-between text-muted fs-6"
                        onClick={() =>
                          setTravelerAddPanelOpenStatus((prev) => !prev)
                        }>
                        <span>
                          {`${nonInputVariables?.noOfAdults} Adult${
                            nonInputVariables?.noOfAdults > 1 ? 's' : ''
                          }`}
                          {` ${nonInputVariables?.noOfChilds} Child${
                            nonInputVariables?.noOfChilds > 1 ? 'ren' : ''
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
                                  onButtonClick={() => {
                                    !showZeroTravelerError &&
                                      setTimeout(() => {
                                        setShowZeroTravelerError(true);
                                      }, 500);
                                  }}
                                />
                              </div>
                              {children?.length > 0 && (
                                <p
                                  className="font-weight-light"
                                  style={{ fontSize: '14px' }}>
                                  Select age of child
                                </p>
                              )}
                              <div className="d-flex gap-2">
                                {children.map((child, index) => {
                                  const ageValue = getValues(
                                    `childInformation.${index}.age`
                                  );

                                  return (
                                    <div key={child.id}>
                                      <select
                                        className="form-select"
                                        onChange={(e) =>
                                          setValue(
                                            `childInformation.${index}.age`,
                                            e.target.value
                                          )
                                        }>
                                        <option value={0} hidden>
                                          {`Child ${
                                            index + 1 > 0 && index + 1 < 10
                                              ? `0${index + 1}`
                                              : index + 1
                                          }`}
                                        </option>

                                        {childAges?.map(
                                          ({ id, age, ageText }) => {
                                            return (
                                              <option
                                                value={age}
                                                key={id}
                                                selected={
                                                  age === parseInt(ageValue)
                                                }>
                                                {ageText}
                                              </option>
                                            );
                                          }
                                        )}
                                      </select>
                                      {errors && (
                                        <p className="text-danger m-0">
                                          {
                                            errors?.[
                                              `childInformation.${index}.age`
                                            ]?.message
                                          }
                                        </p>
                                      )}
                                    </div>
                                  );
                                })}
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

          {adults.map((traveler, index, mainArr) => (
            <Fragment key={traveler.id}>
              {index !== 0 && <hr />}
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center pb-4">
                  <p className="mb-0" style={{ fontSize: '1rem' }}>
                    <strong>#Adult - {mainArr.indexOf(traveler) + 1}</strong>
                  </p>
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
          {formWatch?.adultInformation?.length > 0 &&
            formWatch?.childInformation?.length > 0 && <hr />}
          {children.map((traveler, index, mainArr) => (
            <Fragment key={traveler.id}>
              {index !== 0 && <hr />}
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center pb-4">
                  <p className="mb-0" style={{ fontSize: '1rem' }}>
                    <strong>#Child - {mainArr.indexOf(traveler) + 1}</strong>
                  </p>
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
          <div className="row">
            <div className="col-lg-6 offset-lg-5 card-body ">
              <div className="col-lg-10 d-flex gap-3 justify-content-end">
                <button
                  onClick={() => {
                    if (
                      formWatch?.childInformation?.length <
                      nonInputVariables?.noOfChilds
                    ) {
                      appendChild({}, { shouldFocus: false });
                      handleChildAddRemove();
                    }
                  }}
                  type="button"
                  className="btn btn-primary">
                  Add Child
                </button>
                <button
                  onClick={() => {
                    if (
                      formWatch?.adultInformation?.length <
                      nonInputVariables?.noOfAdults
                    ) {
                      appendAdult({}, { shouldFocus: false });
                    }
                  }}
                  type="button"
                  className="btn btn-primary">
                  Add Adult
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
                  {/* <AppInput
                    name="otherPolicy"
                    label="Other Policy"
                    placeholder="Other policy here"
                    register={register}
                    errors={errors}
                  /> */}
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
                <div className="col-md-12 col-lg-6 offset-lg-6 d-flex flex-column align-items-end">
                  <div className="col-12">
                    <TourSmallTextDisplay
                      name="perPersonCostPrice"
                      label="Per Person Cost Price :"
                      value={nonInputPaymentValues.perPersonCostPrice}
                      register={register}
                      errors={errors}
                    />

                    <TourSmallInput
                      name="packageCostPrice"
                      label="Package Cost Price :"
                      register={register}
                      errors={errors}
                    />

                    <TourSmallTextDisplay
                      name="defaultMarkup"
                      label="Default Markup% :"
                      value={nonInputPaymentValues.defaultMarkup}
                      appendix="%"
                      register={register}
                      errors={errors}
                    />

                    <TourSmallTextDisplay
                      name="packagePriceAfterDefaultMarkup"
                      label="Package Price (Default Markup) :"
                      value={
                        nonInputPaymentValues.packagePriceAfterDefaultMarkup
                      }
                      currency="BDT"
                      register={register}
                      errors={errors}
                    />

                    <TourSmallInput
                      name="currentMarkup"
                      label="Current Markup :"
                      register={register}
                      errors={errors}
                    />

                    <TourSmallInput
                      name="totalPackageSalesPrice"
                      label="Total Package Sales Price :"
                      register={register}
                      errors={errors}
                    />

                    <div className="form-group row mb-2">
                      <div className="col-9 col-form-label d-flex gap-2 align-items-center justify-content-end">
                        <label htmlFor="discount" className="mb-0 d-flex gap-3">
                          Discount :
                          <div className="d-flex gap-2">
                            <input
                              type="radio"
                              id="amount"
                              name="discountFormat"
                              value={1}
                              checked={discountType === 1}
                              onChange={() => {
                                setDiscountType(1);
                              }}
                            />
                            <label
                              className={`mb-0 ${
                                discountType === 1 ? 'fw-bold' : ''
                              }`}
                              style={
                                discountType === 1
                                  ? { color: '#000' }
                                  : { color: '#555' }
                              }
                              role="button"
                              htmlFor="amount">
                              Amount
                            </label>

                            <input
                              type="radio"
                              id="percentage"
                              name="discountFormat"
                              value={2}
                              checked={discountType === 2}
                              onChange={() => {
                                setDiscountType(2);
                              }}
                            />
                            <label
                              className={`mb-0 ${
                                discountType === 2 ? 'fw-bold' : ''
                              }`}
                              style={
                                discountType === 2
                                  ? { color: '#000' }
                                  : { color: '#555' }
                              }
                              role="button"
                              htmlFor="percentage">
                              Percentage
                            </label>
                          </div>
                        </label>
                      </div>
                      <div className="col-3" style={{ fontSize: '1rem' }}>
                        <input
                          type="text"
                          className="form-control"
                          id="discount"
                          {...register('discount')}
                          style={{ textAlign: 'right' }}
                        />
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
                      value={
                        nonInputPaymentValues.totalPackageSalesPriceAfterDiscount
                      }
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
                      value={nonInputPaymentValues.totalPaid}
                      currency="BDT"
                      register={register}
                      errors={errors}
                    />

                    <TourSmallTextDisplay
                      name="totalDue"
                      label="Total Due :"
                      value={nonInputPaymentValues.totalDue}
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
                            console.log(formWatch);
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
                          disabled={tourPostLoading || tourPutLoading}>
                          {updateMode
                            ? tourPutLoading
                              ? 'Updating...'
                              : 'Update'
                            : tourPostLoading
                            ? 'Saving...'
                            : 'Save'}
                        </button>

                        {updateMode ? (
                          <>
                            <button
                              type="button"
                              onClick={refillHandlerForUpdateMode}
                              className="btn btn-info">
                              Reset
                            </button>
                            <button
                              type="button"
                              onClick={fullReset}
                              className="btn btn-danger">
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={fullReset}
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
            {/* TODO - Remove this dev tool */}
            <DevTool placement="bottom-right" control={control} />
          </div>
        </div>
      </form>
    </div>
  );
};

export default PackageBooking;

import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';

export const packageBookingFormDefaultValues = {
  inquiryId: null,
  bookingId: null,

  invoiceAddress: null,
  bookingDate: Date,
  mobileNumber: null,
  bookingEmail: null,
  bookingName: null,

  tourCode: null,
  tourPackageId: null,
  tourName: null,
  tourLocation: null,
  inquiryLocation: null,
  tourDirection: 0,
  travelMode: 0,
  packageFor: 0,
  packageMode: 0,
  noOfNights: null,
  noOfDays: null,
  activityDuration: null,
  journeyDate: Date,
  isHajjUmrah: false,
  tourDescription: '',
  paymentInstruction: null,
  remarks: null,
  refundPolicyId: 0,
  childPolicies: [],
  otherPolicy: null,
  packageCostPrice: null,
  packagePriceAfterDefaultMarkup: null,
  currentMarkup: null,
  totalPackageSalesPrice: null,
  discount: null,

  adultInformation: [],
  childInformation: []
};

export function getPackageBookingFormSchema() {
  const adultSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().notRequired(),
      mobileNumber: yup.string().notRequired(),
      emailAddress: yup.string().email().notRequired(),
      nidCardNumber: yup.string().notRequired(),
      age: yup
        .number()
        .min(1, 'Minimum age is 1')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .notRequired(),
      gender: yup.number().notOneOf([0]).typeError('').notRequired()
    })
  );

  const childSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().notRequired(),
      mobileNumber: yup.string().notRequired(),
      emailAddress: yup.string().email().notRequired(),
      nidCardNumber: yup.string().notRequired(),
      age: yup
        .number()
        .min(1, 'Minimum age is 1')
        .max(12, 'Maximum age is 12')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .notRequired(),
      gender: yup.number().notOneOf([0]).typeError('').notRequired()
    })
  );

  return yup.object().shape(
    {
      // search info
      inquiryId: yup.number().notRequired(),
      bookingId: yup.number().notRequired(),

      // booking customer info
      invoiceAddress: yup.string().required(),
      bookingDate: yup
        .date()
        .typeError('Invalid date')
        .required('Booking date is required'),
      mobileNumber: yup.string().required(),
      bookingEmail: yup
        .string()
        .email('Email is not properly formatted')
        .required(),
      bookingName: yup.string().required(),

      // booking information
      tourCode: yup.string().required(),
      tourPackageId: yup.number().notRequired(), // for payload use only
      tourName: yup.string().required(),
      tourLocation: yup.mixed().required(),
      inquiryLocation: yup.mixed().required(), // for payload use only
      tourDirection: yup
        .string()
        .oneOf(['IN_BOUND', 'OUT_BOUND'])
        .notOneOf([0])
        .required(),
      travelMode: yup
        .string()
        .oneOf(['WITH_FLIGHT', 'WITHOUT_FLIGHT'])
        .notOneOf([0])
        .required(),
      packageMode: yup
        .string()
        .oneOf(['NIGHT_STAY', 'ACTIVITY_BASED'])
        .notOneOf([0])
        .required(),
      packageFor: yup.number().required(),
      noOfNights: yup
        .number()
        .min(0, 'Minimum number of nights is 0')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid data')
        .when(['activityDuration'], {
          is: (activityDuration) => activityDuration,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.required('Number of nights is required')
        }),
      noOfDays: yup
        .number()
        .min(1, 'Minimum number of days is 1')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid data')
        .when(['activityDuration'], {
          is: (activityDuration) => activityDuration,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.required('Number of days is required')
        }),
      activityDuration: yup
        .number()
        .typeError('Activity duration is required')
        .when(['noOfNights', 'noOfDays'], {
          is: (noOfNights, noOfDays) => noOfNights && noOfDays,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) =>
            schema.required('Activity duration is required')
        }),
      journeyDate: yup
        .date()
        .min(new Date().toLocaleDateString(), 'Select an upcoming date')
        .typeError('Invalid date')
        .required('Journey date is required'),
      isHajjUmrah: yup.boolean().notRequired(),
      tourDescription: yup.string().required(),
      paymentInstruction: yup.string().notRequired(),
      remarks: yup.string().notRequired(),

      // booking policy
      refundPolicyId: yup.number().notRequired(),
      childPolicies: yup
        .array()
        .of(
          yup.object().shape({
            label: yup.string().notRequired(),
            value: yup.number().notRequired()
          })
        )
        .notRequired(),
      otherPolicy: yup.string().notRequired(),

      // travelers information
      adultInformation: adultSchema,
      childInformation: childSchema,

      // payment details
      packageCostPrice: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .required('Package cost price is required'),
      packagePriceAfterDefaultMarkup: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .notRequired(),
      currentMarkup: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .notRequired(),
      totalPackageSalesPrice: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .required('Total package sales price is required'),
      discount: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .notRequired()
    },
    [
      ['activityDuration', 'noOfNights'],
      ['activityDuration', 'noOfDays']
    ]
  );
}

export function getAdultsArray(formControl) {
  return useFieldArray({
    name: 'adultInformation',
    control: formControl
  });
}

export function getChildrenArray(formControl) {
  return useFieldArray({
    name: 'childInformation',
    control: formControl
  });
}

export function resetFormFields(fieldsToReset, resetField = () => {}) {
  Array.isArray(fieldsToReset) &&
    fieldsToReset.forEach((field) => {
      resetField(field);
    });
}

export function setTourPackageFormSection(data, setValue) {
  setValue('isHajjUmrah', data?.isHajjUmrahPackage ? true : false);

  // booking information
  if (data?.tourPackageId && data?.packageCode) {
    // when package is not custom
    setValue('tourPackageId', data?.tourPackageId);
    setValue('tourCode', data?.packageCode);
  } else if (!data?.tourPackageId && data?.packageCode) {
    // when the package is custom
    setValue('tourPackageId', data?.packageCode);
    setValue('tourCode', data?.packageCode);
  }

  if (data?.locationId && data?.inquiryLocation) {
    // when location is not custom
    setValue('tourLocation', data?.locationId);
    setValue('inquiryLocation', data?.inquiryLocation);
  } else if (!data?.locationId && data?.inquiryLocation) {
    // when location is custom
    setValue('tourLocation', data?.inquiryLocation);
    setValue('inquiryLocation', data?.inquiryLocation);
  } else if (data?.locationId && !data?.inquiryLocation) {
    // for single tour-package api response, where inquiryLocation is not present
    setValue('tourLocation', data?.locationId);
  }
  setValue('travelMode', data?.travelMode);
  setValue('packageFor', data?.tourAudienceId);
  setValue('noOfNights', data?.noOfNights);
  setValue('activityDuration', data?.activityDuration);

  setValue('tourName', data?.packageName);
  setValue('tourDirection', data?.tourDirection);
  setValue('packageMode', data?.packageMode ? data?.packageMode : 'NIGHT_STAY');
  setValue('noOfDays', data?.noOfDays);

  setValue('tourDescription', data?.tourDescription || null);
  setValue('paymentInstruction', data?.paymentInstruction || null);
  setValue('remarks', data?.remarks || null);
}

export function setPackageBookingForm(
  data,
  setValue,
  appendAdult,
  appendChild
) {
  // search info
  /**
   * This section is for populating tourBookingId when server response for tourInquiryId comes
   * And vice versa
   * And when the data does not come, meaning that the server sends an error, that is handled in the query function
   */
  if (data?.tourInquiryId) {
    setValue('inquiryId', data?.tourInquiryId);
  }
  if (data?.tourBookingId) {
    setValue('bookingId', data?.tourBookingId);
  }

  // booking customer info
  setValue('bookingName', data?.name);
  setValue('bookingEmail', data?.email);
  setValue('invoiceAddress', data?.address);
  setValue('bookingDate', data?.bookingDate);
  setValue('mobileNumber', data?.mobileNumber);

  setTourPackageFormSection(data, setValue);
  setValue('journeyDate', data?.journeyDate);

  // traveler information
  // booking data, where the travellerInformation property is present
  if (data?.travellerInformation) {
    const travelerList = data?.travellerInformation;
    travelerList?.forEach((traveler) => {
      const travelerProcessed = {
        name: traveler?.name,
        mobileNumber: traveler?.mobileNumber,
        emailAddress: traveler?.email,
        nidCardNumber: traveler?.identityInformation,
        age: traveler?.age,
        gender: traveler?.gender?.value
      };
      if (traveler?.age > 12) {
        appendAdult(travelerProcessed);
      } else {
        appendChild(travelerProcessed);
      }
    });
  }

  // booking policy
  setValue('otherPolicy', data?.otherPolicy);
  setValue('refundPolicyId', data?.refundPolicyId);
  const childPoliciesDropdownData = data?.childPolicies?.map((policy) => ({
    label: policy?.policyTitle,
    value: policy?.id
  }));
  setValue('childPolicies', childPoliciesDropdownData);

  // payment section
  setValue('packageCostPrice', data?.packageTotalCostPrice);
  setValue('currentMarkup', data?.currentMarkup);
  setValue('totalPackageSalesPrice', data?.packageSalesPrice);
  setValue('discount', data?.discount);
}

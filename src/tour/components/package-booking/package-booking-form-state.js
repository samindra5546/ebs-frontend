import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';
import { dateFormatter } from '../../tour-utils/dateFormatter';

export const packageBookingFormDefaultValues = {
  invoiceAddress: null,
  bookingDate: dateFormatter(new Date()),
  mobileNumber: null,
  bookingEmail: null,
  bookingName: null,
  tourCode: null,
  tourPackageId: null,
  tourName: null,
  tourLocation: null,
  inquiryLocation: null,
  tourDirection: null,
  travelMode: null,
  packageFor: null,
  packageMode: null,
  noOfNights: null,
  noOfDays: null,
  activityDuration: null,
  journeyDate: null,
  isHajjUmrah: false,
  tourDescription: '',
  paymentInstruction: null,
  remarks: null,
  refundPolicyId: null,
  childPolicies: [],
  otherPolicy: null,
  packageCostPrice: null,
  packagePriceAfterDefaultMarkup: null,
  currentMarkup: null,
  totalPackageSalesPrice: null,
  discountType: 1,
  currentMarkupType: 2,
  discount: null,

  adultInformation: [
    {
      name: '',
      mobileNumber: '',
      emailAddress: '',
      nidCardNumber: '',
      gender: null,
      age: null
    }
  ],
  childInformation: [],
  infantInformation: []
};

export function getPackageBookingFormSchema() {
  const adultSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().notRequired(),
      mobileNumber: yup
        .string()
        .matches(/^[0-9\,\-\+\(\)\s]*$/gm, 'Invalid character used') //eslint-disable-line
        .notRequired(),
      emailAddress: yup
        .string()
        .email('Email is not properly formatted')
        .notRequired(),
      nidCardNumber: yup.string().notRequired(),
      age: yup
        .number()
        // .min(1, 'Minimum age is 1')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Please enter a number')
        .notRequired(),
      gender: yup.number().typeError('').notRequired()
    })
  );

  const childSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().notRequired(),
      mobileNumber: yup
        .string()
        .matches(/^[0-9\,\-\+\(\)\s]*$/gm, 'Invalid character used') //eslint-disable-line
        .notRequired(),
      emailAddress: yup
        .string()
        .email('Email is not properly formatted')
        .notRequired(),
      nidCardNumber: yup.string().notRequired(),
      age: yup
        .number()
        // .min(3, 'Minimum age is 3')
        // .max(12, 'Maximum age is 12')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Please enter a number')
        .notRequired(),
      gender: yup.number().typeError('').notRequired()
    })
  );

  const infantSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().notRequired(),
      mobileNumber: yup
        .string()
        .matches(/^[0-9\,\-\+\(\)\s]*$/gm, 'Invalid character used') //eslint-disable-line
        .notRequired(),
      emailAddress: yup
        .string()
        .email('Email is not properly formatted')
        .notRequired(),
      nidCardNumber: yup.string().notRequired(),
      age: yup
        .number()
        // .min(1, 'Minimum age is 1')
        // .max(2, 'Maximum age is 2')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Please enter a number')
        .notRequired(),
      gender: yup.number().typeError('').notRequired()
    })
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return yup.object().shape(
    {
      // booking customer info
      invoiceAddress: yup.string().required('Invoice address is required'),
      bookingDate: yup
        .date()
        .when(['journeyDate'], {
          is: (journeyDate) => journeyDate,
          then: (schema) =>
            schema.max(
              yup.ref('journeyDate'),
              'Booking date can not exceed journey date'
            ),
          otherwise: (schema) => schema
        })
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid date')
        .required('Booking date is required'),
      mobileNumber: yup
        .string()
        .matches(/^[0-9\,\-\+\(\)\s]*$/gm, 'Invalid character used') //eslint-disable-line
        .required('Mobile number is required'),
      bookingEmail: yup
        .string()
        .email('Email is not properly formatted')
        .required('Booking email is required'),
      bookingName: yup.string().required('Booking name is required'),

      // booking information
      tourCode: yup
        .string()
        .max(5, 'Tour code should be maximum 5 characters')
        .required('Tour code is required'),
      tourPackageId: yup.number().notRequired(), // for payload use only
      tourName: yup.string().required('Tour name is required'),
      tourLocation: yup.mixed().required('Tour location is required'),
      inquiryLocation: yup.mixed().when(['tourLocation'], {
        is: (tourLocation) => tourLocation,
        then: (schema) => schema.notRequired(),
        otherwise: (schema) => schema.required()
      }), // for payload use only
      tourDirection: yup
        .string()
        .oneOf(['IN_BOUND', 'OUT_BOUND'], 'Select an option')
        .required('Tour direction is required'),
      travelMode: yup
        .string()
        .oneOf(['WITH_FLIGHT', 'WITHOUT_FLIGHT'], 'Select an option')
        .required('Travel mode is required'),
      packageMode: yup
        .string()
        .oneOf(['NIGHT_STAY', 'ACTIVITY_BASED'], 'Select an option')
        .required('Package mode is required'),
      packageFor: yup.number().required('Package for is required'),
      noOfNights: yup
        .number()
        .min(1, 'Minimum number of nights is 1')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid data')
        .when(['activityDuration'], {
          is: (activityDuration) => activityDuration,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.required('Number of nights is required')
        }),
      noOfDays: yup
        .number()
        .min(2, 'Minimum number of days is 2')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid data')
        .when(['activityDuration'], {
          is: (activityDuration) => activityDuration,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.required('Number of days is required')
        }),
      activityDuration: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Activity duration is required')
        .when(['noOfNights', 'noOfDays'], {
          is: (noOfNights, noOfDays) => noOfNights && noOfDays,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) =>
            schema.required('Activity duration is required')
        }),
      journeyDate: yup
        .date()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .min(today, 'Journey date can not be any previous date')
        .typeError('Invalid date')
        .required('Journey date is required'),
      isHajjUmrah: yup.boolean().notRequired(),
      tourDescription: yup.string().required('Tour description is required'),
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
      childAges: yup.array().of(
        yup.object().shape({
          age: yup.number().required('Child age is required')
        })
      ),
      infantInformation: infantSchema,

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
      currentMarkupType: yup.number().notRequired(),
      currentMarkup: yup
        .number()
        .min(0.1, 'Minimum 0')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .notRequired(),
      totalPackageSalesPrice: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .notRequired(),
      discountType: yup.number().notRequired(),
      discount: yup
        .number()
        .min(0, 'Minimum 0')
        .when(['discountType'], {
          is: (discountType) => discountType === 1,
          then: (schema) =>
            schema.max(yup.ref('totalPackageSalesPrice'), 'Exceeded total'),
          otherwise: (schema) => schema.max(100, 'Maximum 100')
        })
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

export function getChildAgesArray(formControl) {
  return useFieldArray({
    name: 'childAges',
    control: formControl
  });
}

export function getInfantArray(formControl) {
  return useFieldArray({
    name: 'infantInformation',
    control: formControl
  });
}

// For now, this function does not clear the package code dropdown
export function resetTourPackageFormFields(resetField = () => {}) {
  const fieldsToReset = [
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
  fieldsToReset.forEach((field) => {
    resetField(field);
  });
}

export function setTourPackageFormSection(
  data,
  setValue = () => {},
  locations = [],
  trigger = () => {}
) {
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
    const selectedLocation = locations?.find(
      (location) => location?.value === data?.locationId
    );
    if (selectedLocation?.value) {
      setValue('inquiryLocation', selectedLocation?.label);
    }
  }
  setValue('travelMode', data?.travelMode);
  setValue('packageFor', data?.tourAudienceId);
  setValue('noOfNights', data?.noOfNights);
  setValue('activityDuration', data?.activityDuration);

  setValue('tourName', data?.packageName);
  setValue('tourDirection', data?.tourDirection);
  setValue('packageMode', data?.packageMode ? data?.packageMode : 'NIGHT_STAY');
  setValue('noOfDays', data?.noOfDays);

  setValue('tourDescription', data?.tourDescription || '');
  setValue('paymentInstruction', data?.paymentInstruction || null);
  setValue('remarks', data?.remarks || null);

  const fieldsToReValidate = [
    'tourCode',
    'tourLocation',
    'travelMode',
    'packageFor',
    'noOfNights',
    'activityDuration',
    'tourName',
    'tourDirection',
    'packageMode',
    'noOfDays',
    'tourDescription'
  ];
  trigger && trigger(fieldsToReValidate);
}

export function setPackageBookingForm(
  data,
  setValue = () => {},
  locations = []
) {
  // booking customer info
  setValue('bookingName', data?.name);
  setValue('bookingEmail', data?.email);
  setValue('invoiceAddress', data?.address);
  data?.bookingDate && setValue('bookingDate', data?.bookingDate);
  setValue('mobileNumber', data?.mobileNumber);

  setTourPackageFormSection(data, setValue, locations);
  setValue('journeyDate', data?.journeyDate);

  // traveler information
  // booking data, where the travellerInformation property is present
  if (data?.travellerInformation?.length > 0) {
    const travelerList = data?.travellerInformation;
    const travelerProcessed = {
      name: travelerList[0]?.name,
      mobileNumber: travelerList[0]?.mobileNumber,
      emailAddress: travelerList[0]?.email,
      nidCardNumber: travelerList[0]?.identityInformation,
      age: travelerList[0]?.age,
      gender: travelerList[0]?.gender?.value
    };
    if (data?.noOfAdults > 0) {
      setValue(`adultInformation.${0}`, travelerProcessed);
    } else if (data?.noOfChilds > 0) {
      setValue(`childInformation.${0}`, travelerProcessed);
    } else if (data?.noOfInfants > 0) {
      setValue(`infantInformation.${0}`, travelerProcessed);
    }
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
  setValue('packageSalesPriceWeb', data?.packageSalesPriceWeb);
  setValue('packageCostPrice', data?.packageTotalCostPrice);
  setValue('currentMarkup', data?.currentMarkup);
  setValue('totalPackageSalesPrice', data?.packageSalesPrice);
  setValue('discount', data?.discount);
}

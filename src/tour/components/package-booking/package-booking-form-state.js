import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, useFieldArray } from 'react-hook-form';
import * as yup from 'yup';

function getPackageBookingFormSchema() {
  const adultSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().notRequired(),
      mobileNumber: yup.string().notRequired(),
      emailAddress: yup.string().email().notRequired(),
      nidCardNumber: yup.string().notRequired(),
      // age: yup.lazy((value) =>
      //   value !== ''
      //     ? yup.number().min(1, 'Minimum age is 1').notRequired()
      //     : yup.string().notRequired()
      // ),
      age: yup
        .number()
        .min(1, 'Minimum age is 1')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .notRequired(),
      // gender: yup.object().shape({
      //   name: yup.string().notRequired(),
      //   value: yup.number().typeError('').notRequired()
      // }),
      gender: yup.number().notOneOf([0]).typeError('').notRequired()
    })
  );

  const childSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().notRequired(),
      mobileNumber: yup.string().notRequired(),
      emailAddress: yup.string().email().notRequired(),
      nidCardNumber: yup.string().notRequired(),
      // age: yup.lazy((value) =>
      //   value !== ''
      //     ? yup
      //         .number()
      //         .min(1, 'Minimum age is 1')
      //         .max(12, 'Maximum age is 12')
      //         .notRequired()
      //     : yup.string().notRequired()
      // ),
      age: yup
        .number()
        .min(1, 'Minimum age is 1')
        .max(12, 'Maximum age is 12')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .notRequired(),
      gender: yup.number().notOneOf([0]).typeError('').notRequired()
    })
  );

  return yup.object().shape({
    // search info
    inquiryId: yup.number().notRequired(),
    bookingId: yup.number().notRequired(),

    // booking customer info
    invoiceAddress: yup.string().required(),
    bookingDate: yup.date().required(),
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
      .typeError('Invalid data')
      .min(0, 'Minimum number of nights is 0')
      .required('Number of nights is required'),
    noOfDays: yup
      .number()
      .min(1, 'Minimum number of days is 1')
      .typeError('Invalid data')
      .required('Number of days is required'),
    activityDuration: yup
      .number()
      .typeError('Activity duration is required')
      .when(['noOfNights', 'noOfDays'], {
        is: (noOfNights, noOfDays) => noOfNights && noOfDays,
        then: (schema) => schema.notRequired(),
        otherwise: (schema) => schema.required('Activity duration is required')
      }),
    journeyDate: yup
      .date()
      .typeError('Journey date is required')
      .required('Journey date is required'),
    isHajjUmrah: yup.boolean().notRequired(),
    tourDescription: yup.string().required(),
    paymentInstruction: yup.string().notRequired(),
    remarks: yup.string().notRequired(),
    noOfTravelers: yup
      .number()
      .notOneOf([0], 'Number of travelers should not be zero')
      .required(),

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
      .notRequired(), // Child Policy
    otherPolicy: yup.string().notRequired(),

    // travelers information
    adultInformation: adultSchema,
    childInformation: childSchema,

    // payment details
    perPersonCostPrice: yup
      .number()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .notRequired(), // for payload and calculation use only
    packageCostPrice: yup
      .number()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .typeError('Package cost price is required')
      .required('Package cost price is required'),
    defaultMarkup: yup
      .number()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .notRequired(),
    packagePriceAfterDefaultMarkup: yup
      .number()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .typeError('Package price is required')
      .notRequired(),
    currentMarkup: yup
      .number()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .notRequired(),
    totalPackageSalesPrice: yup
      .number()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .typeError('Total package sales price is required')
      .required('Total package sales price is required'),
    discount: yup
      .number()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .typeError('Discount is required')
      .required('Discount is required'),
    totalPackageSalesPriceAfterDiscount: yup
      .number()
      .min(0, 'Cannot be less than zero')
      .transform((val, orig) => (orig == '' ? undefined : val))
      .typeError('Total package sales price is required')
      .required('Total package sales price is required'),

    totalPaid: yup.number().required(),
    totalDue: yup.number().required()
  });
}

export function getPackageBookingForm() {
  return useForm({
    mode: 'all',
    resolver: yupResolver(getPackageBookingFormSchema()),
    defaultValues: {
      adultInformation: [],
      childInformation: [],
      noOfTravelers: 0,
      tourDescription: '',
      tourPackageId: null,
      tourLocation: null,
      isHajjUmrah: false
    }
  });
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
  data?.tourInquiryId && setValue('inquiryId', data?.tourInquiryId);
  data?.tourBookingId && setValue('bookingId', data?.tourBookingId);

  // booking customer info
  setValue('bookingName', data?.name);
  setValue('bookingEmail', data?.email);
  setValue('invoiceAddress', data?.address);
  setValue('bookingDate', data?.bookingDate);
  setValue('mobileNumber', data?.mobileNumber);

  // booking information
  setValue('tourCode', data?.packageCode);
  setValue('tourPackageId', data?.tourPackageId);
  setValue('tourLocation', data?.locationId);
  setValue('inquiryLocation', data?.inquiryLocation);
  setValue('travelMode', data?.travelMode);
  setValue('packageFor', data?.tourAudienceId);
  setValue('noOfNights', data?.noOfNights);
  setValue('activityDuration', data?.activityDuration);

  setValue('tourName', data?.packageName);
  setValue('tourDirection', data?.tourDirection);
  setValue('packageMode', data?.packageMode);
  setValue('isHajjUmrah', data?.isHajjUmrahPackage);
  setValue('noOfDays', data?.noOfDays);
  setValue('journeyDate', data?.journeyDate);

  setValue('tourDescription', data?.tourDescription);
  setValue('paymentInstruction', data?.paymentInstruction);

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
  } else {
    // inquiry data. where the travellerInformation is not present, only childAges is present
    const childAgeList = data?.childAges;
    childAgeList?.forEach((age) => {
      appendChild({
        age: age.childAge
      });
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
  setValue('perPersonCostPrice', data?.perPersonCost);
  setValue('packageCostPrice', data?.packageTotalCostPrice);
  setValue('defaultMarkup', data?.defaultMarkup);
  setValue('currentMarkup', data?.currentMarkup);
  setValue('totalPackageSalesPrice', data?.packageSalesPrice);
  setValue('discount', data?.discount);
  setValue('totalPackageSalesPriceAfterDiscount', data?.packageNetPrice);
  setValue('totalPaid', data?.totalPaid || 0); // setting 0 for now
  setValue('totalDue', data?.totalDue);
}

import { yupResolver } from '@hookform/resolvers/yup'
import { useForm, useFieldArray } from 'react-hook-form'
import * as yup from 'yup'

function getPackageBookingFormSchema() {
  const adultSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().notRequired(),
      mobileNumber: yup.string().notRequired(),
      emailAddress: yup.string().email().notRequired(),
      nidCardNumber: yup.string().notRequired(),
      age: yup.number().min(1, 'Minimum age is 1').typeError('').notRequired(),
      gender: yup.object().shape({
        name: yup.string().notRequired(),
        value: yup.number().typeError('').notRequired()
      })
    })
  )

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
        .typeError('')
        .notRequired(),
      gender: yup.object().shape({
        name: yup.string().notRequired(),
        value: yup.number().typeError('').notRequired()
      })
    })
  )

  return yup.object().shape({
    discountPercentage: yup.number().required(), // Discount in Percentage
    inquiryLocation: yup.string().required(),
    locationId: yup.number().required(), // Tour Location
    noOfAdults: yup.number().required(), // Taken from the panel that's expanded when "Number of Travelers" dropdown is clicked
    noOfChilds: yup.number().required(), // Same as noOfAdults
    noOfInfants: yup.number().required(), // Same as noOfAdults
    packageCode: yup.string().required(), // Tour Code
    packageName: yup.string().required(), // Tour Name
    packageBookingMethod: yup.number().required(), // Custom / Existing / Modify - need to be sure about its dependencies
    salesChannel: yup.number().required(), // FrontOffice, BackOffice, Agent - not present in the page - need to be sure about its dependencies

    /**
     * My Form Fields Start
     */

    // search info
    inquiryId: yup.number().notRequired(),
    bookingId: yup.number().notRequired(),

    // booking customer info
    invoiceAddress: yup.string().required(), // Invoice Address
    bookingDate: yup.date().required(),
    mobileNumber: yup.string().required(), // Mobile Number
    bookingEmail: yup
      .string()
      .email('Email is not properly formatted')
      .required(), // Booking Email
    bookingName: yup.string().required(), // Booking Name

    // booking information
    tourCode: yup.mixed().required(),
    tourName: yup.string().required(),
    tourLocation: yup.mixed().required(),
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
      .required('Activity duration is required'),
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
      .required(), // Number of Travelers
    // TODO - check if noOfTravelers shows error if its count is zero

    // booking policy
    refundPolicyId: yup.number().notRequired(), // Refund Policy
    childPolicies: yup
      .array()
      .of(
        yup.object().shape({
          label: yup.string().notRequired(),
          value: yup.number().notRequired()
        })
      )
      .notRequired(), // Child Policy
    otherPolicy: yup.string().notRequired(), // Other Policy

    // travelers information
    adultInformation: adultSchema,
    childInformation: childSchema,

    // payment details
    packageCostPrice: yup
      .number()
      .typeError('Package cost price is required')
      .required('Package cost price is required'),
    currentMarkup: yup
      .number()
      .typeError('Current markup is required')
      .required('Current markup is required'),
    defaultMarkup: yup
      .number()
      .typeError('Default markup is required')
      .required('Default markup is required'),
    totalPackageSalesPrice: yup
      .number()
      .typeError('Total package sales price is required')
      .required('Total package sales price is required'), // Package Cost Price - packageNetPrice * number of tourists
    discount: yup
      .number()
      .typeError('Discount is required')
      .required('Discount is required'),

    // payment section
    totalDue: yup.number().required(), // display text - Show the "Total Package Sales Price after discount" here until accounting module is integrated

    /**
     * My Form Fields End
     */

    tourPackageId: yup.number().required(), // Package Type
    tourInquiryId: yup.number().required(), // Request ID
    totalPaid: yup.number().required() // display text - Show the "Total Package Sales Price after discount" here until accounting module is integrated
  })
}

export function getPackageBookingForm() {
  return useForm({
    mode: 'all',
    resolver: yupResolver(getPackageBookingFormSchema()),
    defaultValues: {
      adultInformation: [],
      childInformation: [],
      noOfTravelers: 0,
      tourDescription: ''
    }
  })
}

export function getAdultsArray(formControl) {
  return useFieldArray({
    name: 'adultInformation',
    control: formControl
  })
}

export function getChildrenArray(formControl) {
  return useFieldArray({
    name: 'childInformation',
    control: formControl
  })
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
  data?.tourInquiryId && setValue('inquiryId', data?.tourInquiryId)
  data?.tourBookingId && setValue('bookingId', data?.tourBookingId)

  // booking customer info
  setValue('bookingName', data?.name)
  setValue('bookingEmail', data?.email)
  setValue('invoiceAddress', data?.address)
  setValue('bookingDate', data?.bookingDate)
  setValue('mobileNumber', data?.mobileNumber)

  // booking information
  // TODO - tourCode
  // TODO - tourLocation
  setValue('tourCode', data?.packageCode)
  setValue('tourLocation', data?.locationId)
  setValue('travelMode', data?.travelMode)
  setValue('packageFor', data?.tourAudienceId)
  setValue('noOfNights', data?.noOfNights)
  setValue('activityDuration', data?.activityDuration)

  setValue('tourName', data?.packageName)
  setValue('tourDirection', data?.tourDirection)
  setValue('packageMode', data?.packageMode)
  setValue('isHajjUmrah', data?.isHajjUmrahPackage)
  setValue('noOfDays', data?.noOfDays)
  setValue('journeyDate', data?.journeyDate)

  setValue('tourDescription', data?.tourDescription)
  setValue('paymentInstruction', data?.paymentInstruction)

  // traveler information
  // booking data, where the travellerInformation property is present
  if (data?.travellerInformation) {
    const travelerList = data?.travellerInformation
    travelerList?.forEach((traveler) => {
      const travelerProcessed = {
        name: traveler?.name,
        mobileNumber: traveler?.mobileNumber,
        emailAddress: traveler?.email,
        nidCardNumber: traveler?.identityInformation,
        age: traveler?.age,
        gender: traveler?.gender
      }
      if (traveler?.age > 12) {
        appendAdult(travelerProcessed)
      } else {
        appendChild(travelerProcessed)
      }
    })
  } else {
    // inquiry data. where the travellerInformation is not present, only childAges is present
    const childAgeList = data?.childAges
    childAgeList?.forEach((age) => {
      appendChild({
        age: age.childAge
      })
    })
  }

  // booking policy
  setValue('otherPolicy', data?.otherPolicy)
  setValue('refundPolicyId', data?.refundPolicyId)
  const childPoliciesDropdownData = data?.childPolicies?.map((policy) => ({
    label: policy?.policyTitle,
    value: policy?.id
  }))
  setValue('childPolicies', childPoliciesDropdownData)

  // payment section
  setValue('totalPaid', data?.totalPaid)
  setValue('totalDue', data?.totalDue)
  setValue('currentMarkup', data?.currentMarkup)
  setValue('defaultMarkup', data?.defaultMarkup)
  setValue('discount', data?.discountPercentage)
}

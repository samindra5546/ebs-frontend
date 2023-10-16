import { yupResolver } from '@hookform/resolvers/yup'
import { useForm, useFieldArray } from 'react-hook-form'
import * as yup from 'yup'

function getPackageBookingFormSchema() {
  const adultSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().required(),
      mobileNumber: yup.string().required(),
      emailAddress: yup.string().email().required(),
      nidCardNumber: yup.string().required(),
      age: yup.number().min(1, 'Minimum age is 1').required('Age is required')
    })
  )

  const childSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().required(),
      mobileNumber: yup.string().required(),
      emailAddress: yup.string().email().required(),
      nidCardNumber: yup.string().required(),
      age: yup.number().min(1, 'Minimum age is 1').max(12, 'Maximum age is 12').required('Age is required')
    })
  )

  return yup.object().shape({
    defaultMarkup: yup.number().required(), // Default Markup %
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
    inquiryId: yup.string().notRequired(),
    bookingId: yup.string().notRequired(),

    // booking customer info
    invoiceAddress: yup.string().required(), // Invoice Address
    bookingDate: yup.date().required(),
    mobileNumber: yup.string().required(), // Mobile Number
    bookingEmail: yup.string().email('Email is not properly formatted').required(), // Booking Email
    bookingName: yup.string().required(), // Booking Name

    // booking information
    tourCode: yup.string().required(),
    tourName: yup.string().required(),
    tourLocation: yup.number().required(),
    tourDirection: yup.string().required(),
    travelMode: yup.string().required(),
    packageMode: yup.string().required(),
    packageFor: yup.string().required(),
    noOfNights: yup.number().required(),
    noOfDays: yup.number().required(),
    activityDuration: yup.number().required(),
    journeyDate: yup.date().required(),
    isHajjUmrah: yup.boolean().notRequired(),
    tourDescription: yup.string().required(),
    paymentInstruction: yup.string().notRequired(),
    remarks: yup.string().notRequired(),
    noOfTravelers: yup.number().notOneOf([0], 'Number of travelers should not be zero').required(), // Number of Travelers
    // TODO - check if noOfTravelers shows error if its count is zero

    // booking policy
    refundPolicyId: yup.number().notRequired(), // Refund Policy
    otherPolicy: yup.string().notRequired(), // Other Policy

    // travelers information
    adultInformation: adultSchema,
    childInformation: childSchema,

    // payment details
    packageCostPrice: yup.number().typeError('Package cost price is required').required('Package cost price is required'),
    currentMarkup: yup.number().typeError('Current markup is required').required('Current markup is required'), // Current Markup
    totalPackageSalesPrice: yup.number().typeError('Total package sales price is required').required('Total package sales price is required'), // Package Cost Price - packageNetPrice * number of tourists
    discountInPercentage: yup.number().typeError('Discount is required').required('Discount is required'),

    /**
     * My Form Fields End
     */

    tourPackageId: yup.number().required(), // Package Type
    tourInquiryId: yup.number().required(), // Request ID
    totalPaid: yup.number().required(), // display text - Show the "Total Package Sales Price after discount" here until accounting module is integrated
    totalDue: yup.number().required() // display text - Show the "Total Package Sales Price after discount" here until accounting module is integrated
  })
}

export function getPackageBookingForm() {
  return useForm({
    mode: 'all',
    resolver: yupResolver(getPackageBookingFormSchema()),
    defaultValues: {
      adultInformation: [],
      childInformation: [],
      noOfTravelers: 0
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

export function setPackageBookingForm(data, setValue, setFocus) {
  // set values
}

/* name: yup
      .string()
      .required("Name is required")
      .max(200, "Name can not be more than 200 characters"),
    suppliers: yup.array().min(1, "Suppliers are required"),
    tripTypes: yup.array().notRequired(),
    cabinClasses: yup.array().notRequired(),
    airlineFlag: yup
      .string()
      .oneOf(FLAG_TYPES)
      .required("Airline flag is required"),
    airlines: yup
      .array()
      .when("airlineFlag", (value, schema) =>
        REQUIRED_FLAG_TYPES.includes(value[0])
          ? schema.min(1, "Airlines are required")
          : schema.notRequired(),
      ),
    originAirportFlag: yup
      .string()
      .oneOf(FLAG_TYPES)
      .required("Origin airport flag is required"),
    originAirports: yup
      .array()
      .when("originAirportFlag", (value, schema) =>
        REQUIRED_FLAG_TYPES.includes(value[0])
          ? schema.min(1, "Origin airports are required")
          : schema.notRequired(),
      ),
    destinationAirportFlag: yup
      .string()
      .oneOf(FLAG_TYPES)
      .required("Destination airport flag is required"),
    destinationAirports: yup
      .array()
      .when("destinationAirportFlag", (value, schema) =>
        REQUIRED_FLAG_TYPES.includes(value[0])
          ? schema.min(1, "Destination airports are required")
          : schema.notRequired(),
      ),
    originCityFlag: yup
      .string()
      .oneOf(FLAG_TYPES)
      .required("Origin city flag is required"),
    originCities: yup
      .array()
      .when("originCityFlag", (value, schema) =>
        REQUIRED_FLAG_TYPES.includes(value[0])
          ? schema.min(1, "Origin Cities are required")
          : schema.notRequired(),
      ),
    destinationCityFlag: yup
      .string()
      .oneOf(FLAG_TYPES)
      .required("Destination city flag is required"),
    destinationCities: yup
      .array()
      .when("destinationCityFlag", (value, schema) =>
        REQUIRED_FLAG_TYPES.includes(value[0])
          ? schema.min(1, "Destination Cities are required")
          : schema.notRequired(),
      ),
    originCountryFlag: yup
      .string()
      .oneOf(FLAG_TYPES)
      .required("Origin country flag is required"),
    originCountries: yup
      .array()
      .when("originCountryFlag", (value, schema) =>
        REQUIRED_FLAG_TYPES.includes(value[0])
          ? schema.min(1, "Origin Countries are required")
          : schema.notRequired(),
      ),
    destinationCountryFlag: yup
      .string()
      .oneOf(FLAG_TYPES)
      .required("Destination country flag is required"),
    destinationCountries: yup
      .array()
      .when("destinationCountryFlag", (value, schema) =>
        REQUIRED_FLAG_TYPES.includes(value[0])
          ? schema.min(1, "Destination Countries are required")
          : schema.notRequired(),
      ),
    validFrom: yup
      .date()
      .typeError("Valid from date must be a valid date")
      .required("Valid from date is required"),
    validTo: yup
      .date()
      .typeError("Valid to date must be a valid date")
      .required("Valid to date is required")
      .when("validFrom", (value, schema) =>
        value[0] instanceof Date && !isNaN(value[0])
          ? schema.min(value[0], "Valid to must be greater than valid from")
          : schema,
      ),
    isActive: yup.boolean().required("isActive is required"),
    remarks: yup.string(), */

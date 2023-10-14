import { yupResolver } from '@hookform/resolvers/yup'
import { useForm, useFieldArray } from 'react-hook-form'
import * as yup from 'yup'

function getPackageBookingFormSchema() {
  const travelerSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().required(),
      mobileNumber: yup.string().required(),
      emailAddress: yup.string().email().required(),
      nidCardNumber: yup.string().required(),
      age: yup.number().required()
      // travelerType is not rendered in the page. it's for keeping track only.
      // 1 for adult, 2 for child
      // travelerType: yup.number().oneOf([1, 2]).notRequired()
    })
  )

  return yup.object().shape({
    activityDuration: yup.number().required(), // Activity Duration - (hours count) - In figma, it is Date, but in the backend, it is a number
    defaultMarkup: yup.number().required(), // Default Markup %
    discountPercentage: yup.number().required(), // Discount in Percentage
    isHajjUmrahPackage: yup.boolean().required(), // Is Hajj/Umrah
    inquiryLocation: yup.string().required(),
    journeyDate: '2023-10-10', // Journey Date
    locationId: yup.number().required(), // Tour Location
    noOfNights: yup.number().required(), // No. of Nights
    noOfDays: yup.number().required(), // No. of Days
    noOfAdults: yup.number().required(), // Taken from the panel that's expanded when "Number of Travelers" dropdown is clicked
    noOfChilds: yup.number().required(), // Same as noOfAdults
    noOfInfants: yup.number().required(), // Same as noOfAdults
    packageCode: yup.string().required(), // Tour Code
    packageName: yup.string().required(), // Tour Name
    packageMode: yup.string().oneOf(['NIGHT_STAY']).required(), // Package Mode - ENUM in the backend, has to be dropdown, not text
    packageBookingMethod: yup.number().required(), // Custom / Existing / Modify - need to be sure about its dependencies
    paymentInstruction: yup.string().notRequired(), // Payment Instruction
    salesChannel: yup.number().required(), // FrontOffice, BackOffice, Agent - not present in the page - need to be sure about its dependencies

    /**
     * My Form Fields Start
     */

    // search info
    inquiryId: yup.string().required(),
    bookingId: yup.string().required(),

    // booking customer info
    invoiceAddress: yup.string().required(), // Invoice Address
    bookingDate: yup.date().required(),
    mobileNumber: yup.string().required(), // Mobile Number
    bookingEmail: yup.string().email().required(), // Booking Email
    bookingName: yup.string().required(), // Booking Name

    // booking policy
    refundPolicyId: yup.number().notRequired(), // Refund Policy
    otherPolicy: yup.string().notRequired(), // Other Policy
    noOfTravelers: yup.number().notOneOf([0]).required(), // Number of Travelers
    // TODO - check if noOfTravelers shows error if its count is zero

    // travelers information
    adultInformation: travelerSchema,
    childInformation: travelerSchema,

    // payment details
    packageCostPrice: yup.number().required(),
    currentMarkup: yup.number().required(), // Current Markup
    totalPackageSalesPrice: yup.number().required(), // Package Cost Price - packageNetPrice * number of tourists
    discountInPercentage: yup.number().required(),

    /**
     * My Form Fields End
     */

    travelMode: yup.string().oneOf(['WITH_FLIGHT']).required(), // Travel Mode - same as packageMode
    tourDirection: yup.string().oneOf(['IN_BOUND']).required(), // Tour Direction - same as packageMode
    tourPackageId: yup.number().required(), // Package Type
    tourInquiryId: yup.number().required(), // Request ID
    tourDescription: yup.string().required(), // Tour Description
    totalPaid: yup.number().required(), // display text - Show the "Total Package Sales Price after discount" here until accounting module is integrated
    totalDue: yup.number().required() // display text - Show the "Total Package Sales Price after discount" here until accounting module is integrated
  })
}

export function getPackageBookingForm() {
  return useForm({
    mode: 'all',
    resolver: yupResolver(getPackageBookingFormSchema()),
    defaultValues: {
      adultInformation: [
        // {
        //   travelerName: 'Shourov',
        //   travelerType: 1
        // },
        // {
        //   travelerName: 'Yeasir',
        //   travelerType: 1
        // },
        // {
        //   travelerName: 'Foisal',
        //   travelerAge: 12,
        //   travelerType: 2
        // },
        // {
        //   travelerName: 'Arafat',
        //   travelerType: 1
        // },
        // {
        //   travelerName: 'Emon',
        //   travelerAge: 8,
        //   travelerType: 2
        // }
      ],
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

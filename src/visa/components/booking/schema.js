import * as yup from 'yup';

export const visaBookingSchema = yup.object({
  inquiryNumber: yup.object().required(),
  bookingDate: yup.string(),
  preferredJourneyDate: yup.string().required(),
  visaModeId: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0)
    .required(),
  visaTypeId: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0)
    .required(),
  supplierId: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0)
    .required(),
  contactName: yup.string().optional(),
  phoneNumber: yup.string().optional(),
  email: yup.string().optional(),
  passportDeliveryMode: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0)
    .required(),
  courierAddress: yup.string().optional(),
  visaServiceShortDescription: yup.string().required(),
  noOfTravellers: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(
      1,
      'Please enter a valid number of travelers. The minimum allowed is 1.'
    )
    .required('No of travellers is required'),
  termsAndCondition: yup.string().optional(),
  remarks: yup.string().optional(),
  visaBookingTravellerInfo: yup
    .array()
    .of(
      yup.object().shape({
        travellerName: yup.string().required(),
        dateOfBirth: yup.string().optional(),
        nationality: yup.string().optional(),
        passportNumber: yup.string().required(),
        passportExpiryDate: yup.string().optional()
      })
    )
    .length(yup.ref('noOfTravellers')),
  perPersonPrice: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  totalSupplierCost: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .required(),
  totalVisaFeeBooking: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .required(),
  totalServiceChargeBooking: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .required(),
  convinienceFeeBooking: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  courierFeeBooking: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  otherFeeBooking: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  totalSellingPriceWithoutDiscBooking: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  discountInAmount: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .max(100)
    .min(0)
    .optional(),
  netServiceAmountAfterDiscBooking: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  totalPaid: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  totalDue: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  grossMargin: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional()
});


import * as yup from 'yup';

export const schema = yup.object().shape({
  cancellationRemarks: yup
    .string()
    .trim()
    .max(200, 'Cancellation Remarks must be at most 200 characters')
    .required('Cancellation Remarks is required')
});

export const validationSchema = yup.object().shape({
  bookingNumber: yup.string().nullable(),
  customerName: yup.string().nullable(),
  customerPhone: yup.string().nullable(),
  propertyName: yup.string().nullable(), 
  bookingStatus: yup.array().nullable(),
  dateType: yup.number().nullable(),
  fromDate: yup
    .string()
    .nullable()
    .when('dateType', {
      is: (value) => value !== null && value !== undefined,
      then: (schema) =>
        schema
          .required('Date range is required')
          .min(1, 'Please select a valid date range'),
      otherwise: (schema) => schema.nullable()
    })
});

export const hotelReferenceSchema = yup.object().shape({
  hotelReference: yup
    .string()
    .trim()
    .max(100, 'Hotel Reference must be at most 100 characters')
    .required('Hotel Reference is required')
});

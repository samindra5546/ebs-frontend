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
    .max(100, 'Hotel reference must be at most 100 characters')
    .required('Hotel reference is required')
  // purchaseAmount: yup
  //   .number()
  //   .typeError('Purchase amount must be a valid number') // Ensures only numbers are accepted
  //   .transform(
  //     (value, originalValue) => (originalValue === '' ? undefined : value) // Converts empty string to undefined
  //   )
  //   .required('Purchase amount is required'),
  // file: yup
  //   .mixed()
  //   .required('Invoice file is required') // Ensures the file is uploaded
  //   .test(
  //     'fileType',
  //     'Only PDF files are allowed',
  //     (value) => !value || (value && value.type === 'application/pdf')
  //   )
});

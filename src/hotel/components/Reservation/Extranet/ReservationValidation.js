import * as yup from 'yup';
import {
  MAX_RESERVATION_FILE_SIZE_IN_BYTE,
  validateFile,
  validateImage
} from '../../../../shared/components/custom-uploader/common/utils';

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
  file: yup
    .mixed()
    .test(
      'is-valid-attachment',
      'Invoice must be a valid image or file',
      async (value) => {
        if (!value) return true;

        // Check if it's a valid image
        const isValidImage = await validateImage({
          isRequired: true,
          maxSizeInByte: MAX_RESERVATION_FILE_SIZE_IN_BYTE
        }).isValid(value);

        // Check if it's a valid file
        const isValidFile = await validateFile({
          isRequired: true,
          maxSizeInByte: MAX_RESERVATION_FILE_SIZE_IN_BYTE
        }).isValid(value);

        return isValidImage || isValidFile;
      }
    )
    .nonNullable('Please provide invoice'), // Allow null value,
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
});


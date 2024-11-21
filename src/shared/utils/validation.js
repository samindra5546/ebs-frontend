import * as yup from 'yup';
import { imageDimensionChecker } from './helperUtils';

export const validFileExtensions = {
  image: ['jpg', 'gif', 'png', 'jpeg', 'svg', 'webp'],
  file: ['pdf']
};
export function isValidFileType(fileName, fileType) {
  return (
    fileName &&
    validFileExtensions[fileType].indexOf(fileName.split('.').pop()) > -1
  );
}

export const MAX_IMAGE_SIZE = 10485760; // 10 MB
export const MAX_PDF_SIZE = 41943040; // 40 MB

// Convert bytes to MB
function bytesToMB(bytes) {
  if (typeof bytes !== 'number' || bytes < 0) {
    return 0;
  }
  return bytes / (1024 * 1024); // 1 MB = 1024 * 1024 bytes
}

// Convert MB to bytes
export function MBToBytes(mb) {
  if (typeof mb !== 'number' || mb < 0) {
    return 0;
  }
  // 1 MB = 1024 * 1024 bytes
  return mb * 1024 * 1024;
}

export function validateImage({ required, maxSizeInByte, dimension = {} }) {
  const { maxWidth, maxHeight } = dimension;

  let schema = yup
    .mixed()
    .test(
      'is-valid-type-or-string',
      'Not a valid image type or existing image string',
      (value) => {
        // Skip validation for optional fields if value is null or undefined
        if (!value) return true;
        // Valid URL
        if (typeof value === 'string') return value.trim().length > 0;
        // Validate image file type
        return value && isValidFileType(value.name, 'image');
      }
    )
    .test(
      'is-valid-size-if-file',
      `Max allowed size is ${bytesToMB(maxSizeInByte ?? 0)} MB`,
      (value) => {
        // Skip validation for optional fields
        if (!value) return true;
        // Skip size check for URLs
        if (typeof value === 'string') return true;
        if (maxSizeInByte) {
          // Validate file size if maxSizeInByte is provided
          return value && value.size <= maxSizeInByte;
        }
        return true;
      }
    )
    .test(
      'fileDimension',
      `Maximum size: Width: ${maxWidth}px and Height: ${maxHeight}px`,
      async (value) => {
        // Skip validation for optional fields
        if (!value) return true;
        if (typeof value !== 'string') {
          if (maxWidth && maxHeight) {
            // Validate dimensions if maxWidth and maxHeight are provided
            return await imageDimensionChecker(value, maxWidth, maxHeight);
          }
          return true;
        }
        return true;
      }
    );

  // Conditionally apply required or nullable based on the 'required' parameter
  if (required) {
    schema = schema.required('Image is required');
  } else {
    schema = schema.nullable();
  }

  return schema;
}

export function validateFile({ required, maxSizeInByte }) {
  let schema = yup
    .mixed()
    .test(
      'is-valid-type-or-string',
      'Not a valid file type or existing file string',
      (value) => {
        // Skip validation for optional fields if value is null or undefined
        if (!value) return true;
        // Valid URL
        if (typeof value === 'string') return value.trim().length > 0;
        // Validate file type
        return value && isValidFileType(value.name, 'file');
      }
    )
    .test(
      'is-valid-size-if-file',
      `Max allowed size is ${bytesToMB(maxSizeInByte ?? 0)} MB`,
      (value) => {
        // Skip validation for optional fields
        if (!value) return true;
        // Skip size check for URLs
        if (typeof value === 'string') return true;
        if (maxSizeInByte) {
          // Validate file size if maxSizeInByte is provided
          return value && value.size <= maxSizeInByte;
        }
        return true;
      }
    );

  // Conditionally apply required or nullable based on the 'required' parameter
  if (required) {
    schema = schema.required('File is required');
  } else {
    schema = schema.nullable();
  }

  return schema;
}


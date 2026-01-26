import * as yup from 'yup';

// Allowed file extensions for validation
const validFileExtensions = {
  image: ['jpg', 'png', 'jpeg', 'svg', 'webp'],
  file: ['pdf']
};

// Check if the file name has a valid extension for the given type
function isValidFileType(fileName, fileType) {
  return (
    fileName &&
    validFileExtensions[fileType].indexOf(fileName.split('.').pop()) > -1
  );
}

// Maximum file size constants
export const MAX_IMAGE_FILE_SIZE_IN_MB = 10;
export const MAX_IMAGE_FILE_SIZE_IN_BYTE = mbToBytes(MAX_IMAGE_FILE_SIZE_IN_MB);
export const MAX_PDF_FILE_SIZE_IN_MB = 40;
export const MAX_PDF_FILE_SIZE_IN_BYTE = mbToBytes(MAX_PDF_FILE_SIZE_IN_MB);
export const MAX_RESERVATION_FILE_SIZE_IN_KB = 512;
export const MAX_RESERVATION_FILE_SIZE_IN_BYTE = MAX_RESERVATION_FILE_SIZE_IN_KB * 1024;

/**
 * Convert bytes to megabytes (MB) with precision handling.
 *
 * @param {number} bytes - File size in bytes.
 * @param {number} [precision=2] - Number of decimal places to round to.
 * @returns {number} - File size in MB rounded to the specified precision.
 */
export function bytesToMb(bytes, precision = 2) {
  if (typeof bytes !== 'number' || bytes < 0) {
    return 0;
  }
  const mb = bytes / (1024 * 1024);

  return customRound(mb, precision);
}

/**
 * Convert megabytes (MB) to bytes.
 *
 * @param {number} mb - File size in megabytes.
 * @returns {number} - File size in bytes.
 */
export function mbToBytes(mb) {
  if (typeof mb !== 'number' || mb < 0) {
    return 0;
  }
  return customRound(mb * 1024 * 1024, 0);
}

// Check image dimensions for validation
async function imageDimensionChecker(width = 0, height = 0, image) {
  if (image instanceof Blob || image instanceof File) {
    let img = new Image();
    img.src = URL.createObjectURL(image);
    await img.decode();

    return img.width == width && img.height == height;
  }
}

// Parse a string aspect ratio like "16/9"
function parseAspectRatio(ratio) {
  const [width, height] = ratio.split('/').map(Number);

  return width / height;
}

// Get dimensions of an image file
async function getImageDimensions(image) {
  if (image instanceof Blob || image instanceof File) {
    const img = new Image();
    img.src = URL.createObjectURL(image);
    await img.decode();
    return { width: img.width, height: img.height };
  }
  return { width: 0, height: 0 };
}

// Validate image files with optional size, dimensions, and aspect ratio
export function validateImage({
  isRequired,
  maxSizeInByte,
  dimension = {},
  aspectRatio = undefined
}) {
  const { width, height } = dimension;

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
        if (value instanceof File) {
          return value && isValidFileType(value.name, 'image');
        }
        return true;
      }
    )
    .test(
      'is-valid-size-if-file',
      `Max allowed size is ${bytesToMb(maxSizeInByte ?? 0)} MB`,
      (value) => {
        // Skip validation for optional fields
        if (!value) return true;
        // Skip size check for URLs
        if (typeof value === 'string') return true;
        // Validate file size if maxSizeInByte is provided
        if (value instanceof File && maxSizeInByte) {
          return value && value.size <= maxSizeInByte;
        }
        return true;
      }
    )
    .test(
      'fileDimension',
      `Required dimension, width: ${width}px and height: ${height}px`,
      async (value) => {
        // Skip validation for optional fields
        if (!value) return true;
        // Skip for URLs
        if (typeof value === 'string') return true;
        // Validate dimensions if width and height are provided
        if (value instanceof File && width && height) {
          return await imageDimensionChecker(width, height, value);
        }
        return true;
      }
    )
    .test(
      'aspectRatio',
      `Invalid aspect ratio. Expected ${aspectRatio}`,
      async (value) => {
        // Optional validation
        if (!value) return true;
        // Skip for URLs
        if (typeof value === 'string') return true;
        // Validate against provided aspect ratio
        if (value instanceof File && aspectRatio) {
          const { width: imgWidth, height: imgHeight } =
            await getImageDimensions(value);
          const calculatedRatio = customRound(imgWidth / imgHeight);

          return calculatedRatio === customRound(parseAspectRatio(aspectRatio));
        }
        return true;
      }
    );

  // Conditionally apply required or nullable based on the 'isRequired' parameter
  if (isRequired) {
    schema = schema.required('Image is required');
  } else {
    schema = schema.nullable();
  }

  return schema;
}

export function validateFile({ isRequired, maxSizeInByte }) {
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
        if (value instanceof File) {
          return value && isValidFileType(value.name, 'file');
        }
        return true;
      }
    )
    .test(
      'is-valid-size-if-file',
      `Max allowed size is ${bytesToMb(maxSizeInByte ?? 0)} MB`,
      (value) => {
        // Skip validation for optional fields
        if (!value) return true;
        // Skip size check for URLs
        if (typeof value === 'string') return true;
        // Validate file size if maxSizeInByte is provided
        if (value instanceof File && maxSizeInByte) {
          return value && value.size <= maxSizeInByte;
        }
        return true;
      }
    );

  // Conditionally apply required or nullable based on the 'isRequired' parameter
  if (isRequired) {
    schema = schema.required('File is required');
  } else {
    schema = schema.nullable();
  }

  return schema;
}

/**
 * Extract file name from a given URL.
 * @param {string} url - Input URL.
 * @returns {string | null} File name with extension or `null` if invalid.
 */
export function getFileNameFromUrl(url) {
  try {
    const parsedUrl = new URL(url);
    const fileName = parsedUrl.pathname.split('/').pop();
    return fileName ? decodeURIComponent(fileName) : null;
  } catch {
    return null;
  }
}

export function normalizeDate(dateStr)  {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

// Custom rounding utility
function customRound(value, precision = 2) {
  // Return as-is for integers
  if (Number.isInteger(value)) return value;

  const factor = Math.pow(10, precision);
  return Math.round(value * factor) / factor;
}


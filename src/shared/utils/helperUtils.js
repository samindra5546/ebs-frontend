// result example: "testResults" -> "Test Results"
export const convertToTitleCase = (str = '') => {
  return str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (s) => s.toUpperCase());
};

// result example: "test-results" -> "Test Results"
export const convertHyphenatedToTitleCase = (inputString = '') => {
  return inputString
    .replace(/-([a-z])/g, function (_, letter) {
      return ' ' + letter.toUpperCase();
    })
    .replace(/^\w/, function (firstLetter) {
      return firstLetter.toUpperCase();
    });
};

export const scrollToForm = () => {
  if (window) {
    window.scrollTo({
      behavior: 'smooth',
      top: 100
    });
  }
};

export const sizeOfFile = (bytes) => {
  if (typeof bytes !== 'number') {
    return '';
  }

  if (bytes === 0) {
    return '0.00 B';
  }
  let e = Math.floor(Math.log(bytes) / Math.log(1024));
  return (
    (bytes / Math.pow(1024, e)).toFixed(2) + ' ' + ' KMGTP'.charAt(e) + 'B'
  );
};

export const imageDimensionChecker = async (w = 0, h = 0, image = '') => {
  if (image instanceof Blob || image instanceof File) {
    let img = new Image();
    img.src = URL.createObjectURL(image);
    await img.decode();
    return img.width === parseInt(w) && img.height === parseInt(h);
  }
};

export const getMenuActionPath = () => {
  const pathname = window?.location?.pathname || '';
  const cleanedPathname = pathname?.replace(/^\/|\/$/g, '');
  const pathSegments = cleanedPathname?.split('/');
  return pathSegments[0] || '';
};

export const getPassengerType = (passengerType) => {
  switch (passengerType?.toUpperCase()) {
    case 'ADT':
      return 'Adult';
    case 'INF':
      return 'Infant';
    case 'INS':
      return 'Infant';
    case 'CNN':
      return 'Child';
    case 'CHD':
      return 'Child';

    default:
      return passengerType?.toUpperCase();
  }
};

/**
 * Extracts the file name with extension from a given URL.
 *
 * @param {string} url - The input URL from which to extract the file name.
 * @returns {string | null} - The file name with extension if found, or `null` if invalid or no file name exists.
 *
 * @example
 * getFileNameFromUrl("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf");
 * return: "dummy.pdf"
 */
export function getFileNameFromUrl(url) {
  try {
    // Parse the input URL using the URL constructor
    const parsedUrl = new URL(url);

    // Extract the pathname and split it to get the last segment (the file name)
    const fileName = parsedUrl.pathname.split('/').pop();

    // Decode URI components for readability (handles encoded characters like %20)
    return fileName ? decodeURIComponent(fileName) : null;
  } catch (error) {
    // Log an error for debugging purposes if the URL is invalid
    console.error('Invalid URL:', error.message);

    // Return null for invalid URLs or unexpected errors
    return null;
  }
}

/**
 * Convert bytes to megabytes (MB) with precision handling.
 *
 * @param {number} bytes - File size in bytes.
 * @param {number} [precision=2] - Number of decimal places to round to.
 * @returns {number} - File size in MB rounded to the specified precision.
 */
export function bytesToMB(bytes, precision = 2) {
  if (typeof bytes !== 'number' || bytes < 0) {
    return 0;
  }
  const mb = bytes / (1024 * 1024);

  return parseFloat(mb.toFixed(precision));
}

/**
 * Convert megabytes (MB) to bytes.
 *
 * @param {number} mb - File size in megabytes.
 * @returns {number} - File size in bytes.
 */
export function MBToBytes(mb) {
  if (typeof mb !== 'number' || mb < 0) {
    return 0;
  }
  return Math.floor(mb * 1024 * 1024);
}


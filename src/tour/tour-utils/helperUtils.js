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
 * This function checks if a supplied value is truly a number or not
 * @param {(Number | String)} number - a value, can be in Number or String data type
 * @returns {Boolean} - true for a number, false for a non-number
 */
export function isNumber(value) {
  if (typeof value === 'number') {
    return !Number.isNaN(value); // if it's a valid number, then this will return true
  }

  if (typeof value === 'string') {
    if (value === '') {
      return false;
    }
    const parsedValue = Number(value); // Number(number) will return NaN for strings containing characters other than numbers
    return !Number.isNaN(parsedValue); // if it's NaN, then this will return false, otherwise this will return true for true numbers
  }

  return false; // for all other cases like undefined or null etc.
}

/**
 * This function converts a number with or without decimal into a string,
 * that represents a number with two decimal points precision
 * @param {Object} params
 * @param {(Number | String)} number - A value in Number or String data type
 * @param {Boolean} makeCeil - A flag that enables ceil mode
 * @returns {(Number | String)} Number type for Math.ceil() and String type for  Number.toFixed()
 */
export function maxTwoDigitsAfterDecimal({ number, makeCeil = false }) {
  return isNumber(number)
    ? // numberFormat(number, {
      //     method: 'NA',
      //     maxFractionDigits: 2
      //   })
      makeCeil
      ? Math.ceil(number)
      : number?.toFixed(2)
    : '';
}


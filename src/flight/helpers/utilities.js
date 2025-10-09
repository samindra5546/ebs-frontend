import {
  reportDateFormatter,
  timeFormatter
} from '../../utilities/dateFormatter';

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

export const imageDimensionChecker = async (
  image = null,
  maxWidth = 0,
  maxHeight = 0
) => {
  if (!(image instanceof Blob || image instanceof File)) {
    return false;
  }
  const maxW = parseInt(maxWidth, 10);
  const maxH = parseInt(maxHeight, 10);

  return new Promise((resolve, reject) => {
    let img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error('Failed to load image'));
    };
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve(img.width <= maxW && img.height <= maxH);
    };
    img.src = URL.createObjectURL(image);
  }).catch((error) => {
    console.error(error);
    return false;
  });
};

export const getMenuActionPath = () => {
  const pathname = window?.location?.pathname || '';
  const cleanedPathname = pathname?.replace(/^\/|\/$/g, '');
  const pathSegments = cleanedPathname?.split('/');
  return pathSegments[0] || '';
};

export const getPassengerType = (passengerType, segregate = false) => {
  switch (passengerType?.toUpperCase()) {
    case 'ADT':
      return 'Adult';
    case 'INF':
      return 'Infant';
    case 'INS':
      return 'Infant';
    case 'CNN':
      return `Child${segregate ? ' < 5' : ''}`;
    case 'CHD':
      return `Child${segregate ? ' ≥ 5' : ''}`;

    default:
      return passengerType?.toUpperCase();
  }
};

export const commaText = (value) => {
  return value?.split(',')?.join(', ');
};

export const commaDate = (value) => {
  return value
    ?.split(',')
    ?.map((d) => d.split(' ')[0])
    ?.map((d) => reportDateFormatter(d))
    ?.join(', ');
};

export const commaTime = (value) => {
  return value
    ?.split(',')
    ?.map((d) => timeFormatter(d))
    ?.join(', ');
};

export function showSubmitButtonText({
  createLoading = false,
  updateLoading = false,
  id
}) {
  if (createLoading || updateLoading) {
    return 'Loading';
  }

  return id ? 'Update' : 'Add';
}

// common regular expressions
export const twoDigitAfterDecimalPointRegExp = /^\d+(?:\.\d{1,2})?$/;
export const min1Max16TwoDigitAfterDecimalPointRegExp =
  /^(?=.*\d)\d{1,16}(\.\d{1,2})?$/;

export const handleNumberInput = (e) => {
  const allowedKeys = [
    'Backspace',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Tab',
    'Delete',
    'Enter',
    '.'
  ];

  if (e.key === '+' || e.key === '-') {
    e.preventDefault();
    return;
  }

  if (!allowedKeys.includes(e.key) && !/^[0-9+-]$/.test(e.key)) {
    e.preventDefault();
  }
};

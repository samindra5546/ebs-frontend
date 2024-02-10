import { reportDateFormatter } from '../../utilities/dateFormatter';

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
    ?.map((d) => d.split(' ')[1]?.replace(':00', ''))
    ?.join(', ');
};

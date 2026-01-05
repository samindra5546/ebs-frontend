// trim all string values in an object
export const trimObjectValues = (obj) => {
  const trimmedObj = {};
  Object.keys(obj).forEach((key) => {
    if (typeof obj[key] === 'string') {
      trimmedObj[key] = obj[key].trim();
    } else {
      trimmedObj[key] = obj[key];
    }
  });
  return trimmedObj;
};


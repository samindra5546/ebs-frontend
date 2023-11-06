export const convertArraToString = (inputtedArray) => {
  const idArray = inputtedArray.map((item) => item.id);
  const idString = idArray.join(',');

  return idString;
};

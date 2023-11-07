export const convertArraToString = (inputtedArray) => {
  console.log(inputtedArray, inputtedArray.length);
  if (inputtedArray.length > 0) {
    const idArray = inputtedArray.map((item) => item.id);
    const idString = idArray.join(',');

    return idString;
  } 
  else {
    return null
  }
};

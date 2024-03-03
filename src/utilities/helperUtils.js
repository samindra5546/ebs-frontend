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

// Debounce function
export const debounce = (func, delay = 500) => {
  let inDebounce;
  return function () {
    const context = this;
    const args = arguments;
    clearTimeout(inDebounce);
    inDebounce = setTimeout(() => func.apply(context, args), delay);
  };
};

export const scrollToTopOnAction = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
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

export const formatNum = (number) => {
  return (
    number !== null &&
    number !== undefined &&
    number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  );
};

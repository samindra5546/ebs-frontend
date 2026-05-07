const isValidDate = (value) => {
  if (!value) return false;
  const d = new Date(value);
  return !isNaN(d.getTime());
};

export const fnMinValueDate = (transactionData = {}) => {
  const { backdateTransAllowed = false, activeYearFromDate } = transactionData;

  if (isValidDate(activeYearFromDate) && backdateTransAllowed) {
    return new Date(activeYearFromDate);
  }

  return new Date();
};

export const fnMaxValueDate = (activeYearToDate = '') => {
  const today = new Date();

  if (isValidDate(activeYearToDate)) {
    const toDate = new Date(activeYearToDate);

    // return the smaller one between activeYearToDate and today
    return toDate < today ? toDate : today;
  }

  return today;
};


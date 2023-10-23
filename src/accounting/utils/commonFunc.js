export const isValidNumber = (value) =>
  value ? /^\d+$/.test(value) && !value.includes("e") : false;

export const allowOnlyNumber = (e) => {
  const isValidKey = /^[0-9.]$/.test(e.key);

  const afterDotValue = e.target.value.split(".")[1];

  if (
    !isValidKey ||
    e.key === "e" ||
    (afterDotValue && afterDotValue.length >= 2)
  ) {
    e.preventDefault();
  }
};

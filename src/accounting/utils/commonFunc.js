export const isValidNumber = (value) =>
  value ? /^\d+$/.test(value) && !value.includes("e") : false;

export const allowOnlyNumber = (e) => {
  const isValidKey = /^[0-9.]$/.test(e.key);

  if (!isValidKey || e.key === "e") {
    e.preventDefault();
  }
};

export const allowOnlyIntegerNumber = (e) => {
  const isValidKey = /^[0-9]$/.test(e.key);

  if (!isValidKey || e.key === "e") {
    e.preventDefault();
  }
};

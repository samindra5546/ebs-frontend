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

export const searchValueInColumn = (obj, key, value) => {
  console.log({ obj, key, value });

  if (key === "accStatus") {
    let statusVal = "";

    if (obj[key] === false) {
      statusVal = "inactive";
    } else {
      statusVal = "active";
    }

    if (
      statusVal.includes(value.toLowerCase()) ||
      statusVal.includes(value.toLowerCase().replace("-", ""))
    ) {
      return true;
    }
  }

  if (
    obj[key] &&
    obj[key].toString().toLowerCase().includes(value.toLowerCase())
  ) {
    return true;
  }

  for (const prop in obj) {
    if (typeof obj[prop] === "object" && obj[prop] !== null) {
      if (searchValueInColumn(obj[prop], key, value)) {
        return true;
      }
    } else if (Array.isArray(obj[prop])) {
      for (const item of obj[prop]) {
        if (searchValueInColumn(item, key, value)) {
          return true;
        }
      }
    }
  }
  return false;
};

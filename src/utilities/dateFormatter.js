import moment from "moment";

export const dateFormatter = (date) => {
  return date && moment(date).format("YYYY-MM-DD");
};
export const dateTimeFormatter = (date) => {
  return date && moment(date).format("YYYY-MM-DD, h:mm A");
};

export const timeFormatter = (date) => {
  return date && moment(date).format("hh:mm:ss");
};

export const prettyDateTime = (date, descriptive = false) => {
  // expects incoming date in this format: 2023-08-31 15:30:00
  const momentDate = moment(date);

  if (!momentDate.isValid()) {
    return "";
  }

  if (descriptive) {
    return momentDate.format("DD MMM, YYYY - hh:mm a");
  }

  return momentDate.format("DD-MM-YYYY - h:mm A");
};

export const getCurrentDateTime = () => {
  return moment(
    new Date().toLocaleString([], { timeZone: "Asia/Dhaka" }),
  ).format("YYYY-MM-DDTHH:mm");
};

export const getCurrentDate = () => {
  return moment(
    new Date().toLocaleString([], { timeZone: "Asia/Dhaka" }),
  ).format("YYYY-MM-DD");
};

export const getSubtractedDate = (days) => {
  const today = new Date();
  return today.setDate(today.getDate() - days + 1); // +1 for today
};

export const fromDateTime = moment(new Date()).format("YYYY-MM-DDT00:00:00");

export const toDateTime = moment(new Date()).format("YYYY-MM-DDT23:59:59");

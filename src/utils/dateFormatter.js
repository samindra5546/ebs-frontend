import moment from "moment";

export const dateFormatter = (date) => {
  return date && moment(date).format("YYYY-MM-DD");
};

export const getCurrentDateTime = () => {
  return moment(
    new Date().toLocaleString([], { timeZone: "Asia/Dhaka" })
  ).format("YYYY-MM-DDTHH:mm");
}

export const getCurrentDate = () => {
  return moment(
    new Date().toLocaleString([], { timeZone: "Asia/Dhaka" })
  ).format("YYYY-MM-DD");
}

export const getSubtractedDate = (days) => {
  const today = new Date();
  return today.setDate((today.getDate() - days) + 1);  // +1 for today
}
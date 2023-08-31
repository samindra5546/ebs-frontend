import moment from "moment";

export const dateFormatter = (date) => {
  return date && moment(date).format("YYYY-MM-DD");
};

export const prettyDateTime = (date, formatName = "short") => {
  let prettyFormat =  "";
  switch(formatName) {
    case "short":
      prettyFormat = "DD-MM-YYYY - h:mm A"
      break;
    case "descriptive":
      prettyFormat = "DD MMM, YYYY - hh:mm a"
      break;
  } 
  return moment(date).format(prettyFormat)
}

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
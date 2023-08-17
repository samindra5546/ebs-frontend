import moment from "moment";

const dateFormater = (date) => {
  const newDate = moment(date).format("YYYY-MM-DD");
  return newDate;
};
export default dateFormater;

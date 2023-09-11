import moment from "moment";

export const fromDateTime = moment(new Date()).format("YYYY-MM-DDT00:00:00");
export const toDateTime = moment(new Date()).format("YYYY-MM-DDT23:59:59");

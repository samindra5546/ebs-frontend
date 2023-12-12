import moment from 'moment';

export const dateFormatter = (date) => {
  return date && moment(date).format('YYYY-MM-DD');
};

export const visaBookingDateFormatter = (date) => {
  return date && moment(date, 'yyyy-mm-dd').format('DD-MMM-YYYY');
};


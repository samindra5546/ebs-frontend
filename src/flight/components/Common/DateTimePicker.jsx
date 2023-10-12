import React, { useState } from "react";
import ReactDatePicker from "react-datepicker";

const DateTimePicker = () => {
  const [startDate, setStartDate] = useState();
  return (
    <ReactDatePicker
      className="form-control"
      selected={startDate}
      onChange={(date) => setStartDate(date)}
      dateFormat="dd MMM, yyyy - hh:mm"
      placeholderText="Select date and time"
      icon="fa-regular fa-calendar-days"
      timeFormat="HH:mm"
      timeIntervals={5}
      showIcon
      showTimeSelect
      showYearDropdown
      showMonthDropdown
      isClearable
    />
  );
};

export default DateTimePicker;

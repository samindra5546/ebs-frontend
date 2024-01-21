import moment from 'moment';
import React, { useMemo } from 'react';
import DatePicker from 'react-datepicker';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';

const CustomDatePicker = ({
  control,
  name,
  label = '',
  min,
  max,
  defaultValue,
  isRequired = false,
  hideLabel = false,
  inlineLabel = true,
  isRangePicker = false,
  isWithPortal = false,
  isClearable = false,
  showTimeInput = false,
  placeholder = '',
  size = 'medium',
  format = 'dd MMM, yyyy',
  position = '4/8', // 4 columns for label & 8 columns for field
  ...otherProps
}) => {
  const today = defaultValue ? new Date(defaultValue) : new Date();
  const years = range(today.getFullYear() - 100, today.getFullYear() + 50, 1);
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  const formatDate = (date) => {
    if (!showTimeInput) {
      const current = new Date();
      date.setHours(current.getHours());
      date.setMinutes(current.getMinutes());
      date.setSeconds(current.getSeconds());
    }
    return moment(date).format('YYYY-MM-DDTHH:mm:ss');
  };

  const generateDateVal = (date) =>
    !date ? null : typeof date === 'string' ? new Date(date) : date;

  const handleChange = (date, handler) => {
    console.log({ date });
    handler(
      !isRangePicker
        ? formatDate(date)
        : [
            date?.[0] ? formatDate(date[0]) : null,
            date?.[1] ? formatDate(date[1]) : null
          ]
    );
  };
  return (
    <div className="row justify-content-between align-items-center">
      {!hideLabel && (
        <div
          className={inlineLabel ? `col-lg-${positionValue[0]}` : 'col-lg-12'}>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div
        className={
          inlineLabel && !hideLabel ? `col-lg-${positionValue[1]}` : 'col-lg-12'
        }>
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue}
          render={({ field: { value, onChange }, fieldState: { error } }) => {
            return (
              <div className="w-100">
                <DatePicker
                  className="form-control"
                  minDate={min}
                  maxDate={max}
                  dateFormat={format}
                  showTimeInput={showTimeInput}
                  placeholderText={placeholder ? placeholder : format}
                  selectsRange={isRangePicker}
                  withPortal={isWithPortal}
                  isClearable={isClearable}
                  renderCustomHeader={({ date, changeYear, changeMonth }) => (
                    <div
                      style={{
                        margin: 10,
                        display: 'flex',
                        justifyContent: 'center'
                      }}>
                      <select
                        value={date.getFullYear()}
                        onChange={({ target: { value } }) => changeYear(value)}>
                        {years.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>

                      <select
                        value={months[date.getMonth()]}
                        onChange={({ target: { value } }) =>
                          changeMonth(months.indexOf(value))
                        }>
                        {months.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  selected={
                    !isRangePicker
                      ? value && typeof value == 'string'
                        ? new Date(value)
                        : value
                      : null
                  }
                  startDate={
                    !isRangePicker ? null : generateDateVal(value?.[0])
                  }
                  endDate={!isRangePicker ? null : generateDateVal(value?.[1])}
                  onChange={(date) => handleChange(date, onChange)}
                  value={value}
                  {...otherProps}
                />

                {error && <p className="text-danger m-0">{error?.message}</p>}
              </div>
            );
          }}
        />
      </div>
    </div>
  );
};

export default CustomDatePicker;

function range(start, end, step) {
  // Initialize an empty array to store the range
  let array = [];
  // If start is not specified, set it to 0
  if (start === undefined) {
    start = 0;
  }
  // If step is not specified, set it to 1
  if (step === undefined) {
    step = 1;
  }
  // If step is 0, throw an error
  if (step === 0) {
    throw new Error('Step cannot be zero.');
  }
  // If start is less than end and step is positive, create an ascending range
  if (start < end && step > 0) {
    // Loop from start to end, incrementing by step
    for (let i = start; i < end; i += step) {
      // Push the current value to the array
      array.push(i);
    }
  }
  // If start is greater than end and step is negative, create a descending range
  else if (start > end && step < 0) {
    // Loop from start to end, decrementing by step
    for (let i = start; i > end; i += step) {
      // Push the current value to the array
      array.push(i);
    }
  }
  // Otherwise, return an empty array
  else {
    return array;
  }
  // Return the array
  return array;
}


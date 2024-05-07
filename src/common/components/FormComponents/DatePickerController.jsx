import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

//#region Helper methods
const isSameDay = (date1, date2) =>
  date1.toDateString() === date2.toDateString();

const isSameHour = (date1, date2) =>
  isSameDay(date1, date2) && date1.getHours() === date2.getHours();
//#endregion

const DatePickerController = ({
  name = '',
  control = {},
  defaultValue = null,
  min,
  max,
  readOnly = false,
  dateOnly = false
}) => {
  const handleDateDisable = (date) => {
    if (!min && !max) {
      return false;
    }

    let minDate, maxDate;
    if (min) {
      minDate = new Date(min);
      minDate.setHours(0, 0, 0, 0);
    }
    if (max) {
      maxDate = new Date(max);
      maxDate.setHours(23, 59, 59, 999);
    }

    const selectedDate = new Date(date);
    const isMinValid = !!minDate;
    const isMaxValid = !!maxDate;

    if (!isMinValid && !isMaxValid) {
      return false;
    }

    if (isMinValid && isMaxValid) {
      return selectedDate < minDate || selectedDate > maxDate;
    } else if (isMinValid) {
      return selectedDate < minDate;
    } else if (isMaxValid) {
      return selectedDate > maxDate;
    }

    return false;
  };

  const handleHourDisable = (hour, date) => {
    if (!min && !max) {
      return false;
    }

    const selectedDate = new Date(date);
    let minDate = min ? new Date(min) : null;
    let maxDate = max ? new Date(max) : null;

    if (minDate && maxDate) {
      return (
        (isSameDay(selectedDate, minDate) && hour < minDate.getHours()) ||
        (isSameDay(selectedDate, maxDate) && hour > maxDate.getHours())
      );
    } else if (minDate && isSameDay(selectedDate, minDate)) {
      return hour < minDate.getHours();
    } else if (maxDate && isSameDay(selectedDate, maxDate)) {
      return hour > maxDate.getHours();
    }

    return false;
  };

  const handleMinuteDisable = (minute, date) => {
    if (!min && !max) {
      return false;
    }

    const selectedDate = new Date(date);
    let minDate = min ? new Date(min) : null;
    let maxDate = max ? new Date(max) : null;

    if (minDate && maxDate) {
      return (
        (isSameHour(selectedDate, minDate) && minute < minDate.getMinutes()) ||
        (isSameHour(selectedDate, maxDate) && minute > maxDate.getMinutes())
      );
    } else if (minDate && isSameHour(selectedDate, minDate)) {
      return minute < minDate.getMinutes();
    } else if (maxDate && isSameHour(selectedDate, maxDate)) {
      return minute > maxDate.getMinutes();
    }

    return false;
  };

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({
        field: { value: fieldValue, onChange: fieldOnChange },
        fieldState: { error }
      }) => {
        const currentValue = new Date(fieldValue);

        return (
          <Fragment>
            <DatePicker
              editable={false}
              disabled={readOnly}
              readOnly={readOnly}
              id={`input-${name}`}
              placeholder={dateOnly ? 'DD MMM, YYYY' : 'DD MMM, YYYY - HH:MM'}
              classPrefix="custom-date-picker"
              format={dateOnly ? 'dd MMM, yyyy' : 'dd MMM, yyyy - HH:mm'}
              shouldDisableDate={handleDateDisable}
              shouldDisableHour={handleHourDisable}
              shouldDisableMinute={handleMinuteDisable}
              value={
                !!fieldValue && currentValue.toString() !== 'Invalid Date'
                  ? new Date(currentValue.toISOString().slice(0, -1))
                  : null
              }
              onChange={(value) => {
                fieldOnChange(
                  value
                    ? new Date(
                        value.getTime() - value.getTimezoneOffset() * 60000
                      )
                        .toISOString()
                        .slice(0, 19)
                        .concat('Z')
                    : null
                );
              }}
            />

            {error && <p className="text-danger m-0">{error?.message}</p>}
          </Fragment>
        );
      }}
    />
  );
};

export default DatePickerController;

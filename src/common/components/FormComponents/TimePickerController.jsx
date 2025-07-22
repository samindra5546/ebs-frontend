import React from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

const TimePickerController = ({
  name = '',
  control,
  defaultValue = null,
  min = null,
  max = null,
  readOnly = false
}) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={parseDefaultInputValue(defaultValue)}
      render={({
        field: { value: fieldValue, onChange: fieldOnChange },
        fieldState: { error }
      }) => (
        <>
          <DatePicker
            format="HH:mm"
            placeholder="HH:MM"
            hideHours={!readOnly}
            hideMinutes={!readOnly}
            editable={false}
            disabled={readOnly}
            readOnly={readOnly}
            id={`input-${name}`}
            classPrefix="custom-time-picker"
            shouldDisableHour={(hour, date) => handleHourDisable(min, max, hour, date)}
            shouldDisableMinute={(minute, date) => handleMinuteDisable(min, max, minute, date)}
            value={getInputValue(fieldValue)}
            onChange={(value) => fieldOnChange(handleInputValueChange(value))}
          />

          {error && <p className="text-danger m-0">{error.message}</p>}
        </>
      )}
    />
  );
};

//#region Helpers

const getInputValue = (fieldValue) => {
  if (!fieldValue) return null;
  if (fieldValue instanceof Date) return fieldValue;

  const date = new Date(fieldValue);
  return isNaN(date.getTime()) ? null : date;
};

const parseDefaultInputValue = (fieldValue) => {
  if (!fieldValue) return null;
  const date = fieldValue instanceof Date ? fieldValue : new Date(fieldValue);
  return isNaN(date.getTime()) ? null : date.toISOString();
};

const handleInputValueChange = (value) => {
  return value ? value.toISOString() : null;
};

const isSameDay = (d1, d2) => d1.toDateString() === d2.toDateString();
const isSameHour = (d1, d2) => isSameDay(d1, d2) && d1.getHours() === d2.getHours();

const handleHourDisable = (min, max, hour, date) => {
  const selectedDate = new Date(date);
  const minDate = min ? new Date(min) : null;
  const maxDate = max ? new Date(max) : null;

  if (minDate && isSameDay(selectedDate, minDate) && hour < minDate.getHours()) {
    return true;
  }
  if (maxDate && isSameDay(selectedDate, maxDate) && hour > maxDate.getHours()) {
    return true;
  }
  return false;
};

const handleMinuteDisable = (min, max, minute, date) => {
  const selectedDate = new Date(date);
  const minDate = min ? new Date(min) : null;
  const maxDate = max ? new Date(max) : null;

  if (minDate && isSameHour(selectedDate, minDate) && minute < minDate.getMinutes()) {
    return true;
  }
  if (maxDate && isSameHour(selectedDate, maxDate) && minute > maxDate.getMinutes()) {
    return true;
  }
  return false;
};

//#endregion

export default TimePickerController;

import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';
import { format } from 'date-fns';

const DatePickerController = ({
  name = '',
  control = {},
  defaultValue = null,
  min = null,
  max = null,
  readOnly = false,
  label = '',
  placeholder = 'Select date',
  canEdit = true,
  disabledOkBtn = true,
  weekEnds = '', // example: 'Fri,Sat'
  holidays = '',
  showError = true,
  onDateSelect = () => {},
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
        <div className="form-group mb-3">
          {label && <label htmlFor={`input-${name}`}>{label}</label>}
          <DatePicker
            editable={canEdit}
            disabled={readOnly}
            readOnly={readOnly}
            id={`input-${name}`}
            placeholder={placeholder}
            classPrefix="custom-date-picker"
            format="yyyy-MM-dd"
            shouldDisableDate={(date) =>
              handleDateDisable(min, max, date, weekEnds, holidays)
            }
            value={getInputValue(fieldValue)}
            onChange={(value) => {
              const formatted = value ? format(new Date(value), 'yyyy-MM-dd') : null;
              fieldOnChange(formatted);
              onDateSelect(formatted);
            }}
            oneTap={disabledOkBtn}
          />

          {error && showError && (
            <div className="invalid-feedback d-block">{error?.message}</div>
          )}
        </div>
      )}
    />
  );
};

// 🗂️ Helper: normalize input value for rsuite
const getInputValue = (fieldValue) => {
  if (!fieldValue) return null;
  return new Date(fieldValue);
};

// 🗂️ Helper: parse default input to Date
const parseDefaultInputValue = (fieldValue) => {
  if (!fieldValue) return null;
  return new Date(fieldValue);
};

// 🗂️ Keep your same custom disable logic:
const handleDateDisable = (min, max, date, weekEnds, holidays) => {
  const dayNameToIndex = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6
  };
  const selectedDate = new Date(date);
  selectedDate.setHours(0, 0, 0, 0);

  if (weekEnds) {
    const isDayDisabled = weekEnds
      .split(',')
      .map((day) => dayNameToIndex[day.trim()])
      .includes(selectedDate.getDay());
    if (isDayDisabled) return true;
  }

  if (holidays) {
    const isHoliday = holidays
      .split(',')
      .map((d) => new Date(d.trim()).setHours(0, 0, 0, 0))
      .includes(selectedDate.getTime());
    if (isHoliday) return true;
  }

  if (min && selectedDate < new Date(min).setHours(0, 0, 0, 0)) return true;
  if (max && selectedDate > new Date(max).setHours(23, 59, 59, 999)) return true;

  return false;
};

export default DatePickerController;


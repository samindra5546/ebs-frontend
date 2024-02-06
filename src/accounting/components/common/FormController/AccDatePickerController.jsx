import moment from 'moment';
import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

const AccDatePickerController = ({
  name = '',
  control = {},
  min,
  max,
  readOnly = false,
  dateOnly = false
}) => {
  const handleDateDisable = (date) => {
    if (!min && !max) {
      return false;
    }

    let minWithTime, maxWithTime;
    if (min) {
      minWithTime = moment(min).startOf('day');
    }
    if (max) {
      maxWithTime = moment(max).endOf('day');
    }

    const selectedDate = moment(date);
    const isMinValid = minWithTime ? minWithTime.isValid() : false;
    const isMaxValid = maxWithTime ? maxWithTime.isValid() : false;

    if (!isMinValid && !isMaxValid) {
      return false;
    }

    if (isMinValid && isMaxValid) {
      return (
        selectedDate.isBefore(minWithTime) || selectedDate.isAfter(maxWithTime)
      );
    } else if (isMinValid) {
      return selectedDate.isBefore(minWithTime);
    } else if (isMaxValid) {
      return selectedDate.isAfter(maxWithTime);
    }

    return false;
  };

  const handleHourDisable = (hour, date) => {
    if (!min && !max) {
      return false;
    }

    const selectedDate = moment(date);
    const minWithTime = min ? moment(min) : null;
    const maxWithTime = max ? moment(max) : null;

    if (minWithTime && maxWithTime) {
      return (
        (selectedDate.isSame(minWithTime, 'day') &&
          hour < minWithTime.hours()) ||
        (selectedDate.isSame(maxWithTime, 'day') && hour > maxWithTime.hours())
      );
    } else if (minWithTime && selectedDate.isSame(minWithTime, 'day')) {
      return hour < minWithTime.hours();
    } else if (maxWithTime && selectedDate.isSame(maxWithTime, 'day')) {
      return hour > maxWithTime.hours();
    }

    return false;
  };

  const handleMinuteDisable = (minute, date) => {
    if (!min && !max) {
      return false;
    }

    const selectedDate = moment(date);
    const minWithTime = min ? moment(min) : null;
    const maxWithTime = max ? moment(max) : null;

    if (minWithTime && maxWithTime) {
      return (
        (selectedDate.isSame(minWithTime, 'day') &&
          selectedDate.isSame(minWithTime, 'hour') &&
          minute < minWithTime.minutes()) ||
        (selectedDate.isSame(maxWithTime, 'day') &&
          selectedDate.isSame(maxWithTime, 'hour') &&
          minute > maxWithTime.minutes())
      );
    } else if (
      minWithTime &&
      selectedDate.isSame(minWithTime, 'day') &&
      selectedDate.isSame(minWithTime, 'hour')
    ) {
      return minute < minWithTime.minutes();
    } else if (
      maxWithTime &&
      selectedDate.isSame(maxWithTime, 'day') &&
      selectedDate.isSame(maxWithTime, 'hour')
    ) {
      return minute > maxWithTime.minutes();
    }

    return false;
  };

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={null}
      render={({
        field: { value: fieldValue, onChange: fieldOnChange },
        fieldState: { error }
      }) => {
        const dateValue = moment(fieldValue);
        const isValidDate = !!fieldValue && dateValue?.isValid();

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
              value={isValidDate ? dateValue.toDate() : null}
              onChange={(value) =>
                fieldOnChange(
                  value
                    ? moment(value).format(
                        dateOnly ? 'YYYY-MM-DD' : 'YYYY-MM-DDTHH:mm:ss'
                      )
                    : null
                )
              }
            />

            {error && <p className="text-danger m-0">{error?.message}</p>}
          </Fragment>
        );
      }}
    />
  );
};

export default AccDatePickerController;

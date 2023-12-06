import moment from 'moment';
import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

const DatePickerController = ({
  name = '',
  control = {},
  min,
  max,
  readOnly = false,
  dateOnly = false,
  isQueryField = false,
  ...otherProps
}) => {
  const handleDateDisable = (date) => {
    const isMinValid = min ? moment(min).isValid() : true;
    const isMaxValid = max ? moment(max).isValid() : true;

    if (!isMinValid || !isMaxValid) {
      return false;
    }

    if (min && max) {
      return moment(date).isBefore(min) || moment(date).isAfter(max);
    } else if (min) {
      return moment(date).isBefore(min);
    } else if (max) {
      return moment(date).isAfter(max);
    }

    return false;
  };

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={isQueryField ? '' : null}
      render={({ field: { value, onChange }, fieldState: { error } }) => {
        const dateValue = moment(value);
        const isValidDate = !!value && dateValue?.isValid();

        return (
          <Fragment>
            <DatePicker
              block
              size="lg"
              editable={false}
              disabled={readOnly}
              placeholder={dateOnly ? 'DD MMM, YYYY' : 'DD MMM, YYYY - HH:MM'}
              classPrefix="date-picker"
              format={dateOnly ? 'dd MMM, yyyy' : 'dd MMM, yyyy - HH:mm'}
              shouldDisableDate={handleDateDisable}
              value={isValidDate ? dateValue.toDate() : null}
              onChange={(value) =>
                onChange(
                  value
                    ? moment(value).format('YYYY-MM-DDTHH:mm:ss')
                    : isQueryField
                      ? ''
                      : null
                )
              }
              {...otherProps}
            />

            {error && <p className="text-danger m-0">{error?.message}</p>}
          </Fragment>
        );
      }}
    />
  );
};

export default DatePickerController;

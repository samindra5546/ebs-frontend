import moment from 'moment';
import React, { Fragment, useState } from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker, Button, Stack } from 'rsuite';
import FormLabel from '../common/FormLabel';

const CustomDatePicker = ({
  control,
  name,
  label = '',
  min,
  max,
  isRequired = false,
  hideLabel = false,
  inlineLabel = true,
  labelCls = '',
  fieldCls = '',
  readOnly = false,
  dateOnly = true,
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
      return (
        moment(date).isBefore(min, 'date') || moment(date).isAfter(max, 'date')
      );
    } else if (min) {
      return moment(date).isBefore(min, 'date');
    } else if (max) {
      return moment(date).isAfter(max, 'date');
    }

    return false;
  };
  return (
    <div className="row align-items-center">
      {!hideLabel && (
        <div
          className={
            labelCls ? labelCls : inlineLabel ? 'col-lg-4' : 'col-lg-12'
          }>
          <FormLabel title={label} required={isRequired} />
        </div>
      )}
      <div
        className={
          fieldCls
            ? fieldCls
            : inlineLabel && !hideLabel
              ? 'col-lg-8'
              : 'col-lg-12'
        }>
        <Controller
          name={name}
          control={control}
          defaultValue={isQueryField ? '' : null}
          render={({ field: { value, onChange }, fieldState: { error } }) => {
            const dateValue = moment(value);
            const isValidDate = !!value && dateValue?.isValid();

            return (
              <Fragment>
                <div className='d-none'>
                  <Stack>
                  <Button></Button>
                  </Stack>
                </div>
                <DatePicker
                  block
                  size="lg"
                  editable={false}
                  disabled={readOnly}
                  placeholder={
                    dateOnly ? 'DD MMM, YYYY' : 'DD MMM, YYYY - HH:MM'
                  }
                  // classPrefix="date-picker"
                  format={dateOnly ? 'dd MMM, yyyy' : 'dd MMM, yyyy - HH:mm'}
                  shouldDisableDate={handleDateDisable}
                  value={isValidDate ? dateValue.toDate() : null}
                  onSelect={(value) => {
                    onChange(
                      value
                        ? moment(value).format('YYYY-MM-DDTHH:mm:ss')
                        : isQueryField
                          ? ''
                          : null
                    );
                  }}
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
      </div>
    </div>
  );
};

export default CustomDatePicker;

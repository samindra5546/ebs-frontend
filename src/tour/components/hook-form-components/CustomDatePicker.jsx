import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import DatePicker from 'react-datepicker';
import FormLabel from '../common/FormLabel';
import { visaBookingDateFormatter } from '../../../visa/visa-utils/dateFormatter';
import moment from 'moment';

const CustomDatePicker = ({
  control,
  selectedDate,
  name,
  label = '',
  isRequired = false,
  type = 'text',
  conditions = {},
  hideLabel = false,
  isMultiline = false,
  inlineLabel = true,
  labelCls = '',
  fieldCls = '',
  dateFormat = 'DD-MMM-YYYY'
}) => {
  const formattedValue = (val) => moment(val).format(dateFormat);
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
          control={control}
          name={name}
          render={({ field, fieldState: { error } }) => (
            <Fragment>
              <DatePicker
                {...field}
                value={
                  field?.value ? formattedValue(new Date(field.value)) : null
                }
                id={name}
                onChange={(date) => field.onChange(formattedValue(date))}
                autoComplete="off"
                isClearable={false}
                showPopperArrow={false}
                selected={selectedDate}
                wrapperClassName="d-block"
                className="form-control"
                placeholderText="Select Date"
                dateFormat={dateFormat}
                {...conditions}
              />
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </Fragment>
          )}
        />
      </div>
    </div>
  );
};

export default CustomDatePicker;


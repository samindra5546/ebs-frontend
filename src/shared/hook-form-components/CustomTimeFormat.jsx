import React, { Fragment, useMemo } from 'react';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';
import { numberFormat } from '../utils/numberFormat';

const CustomTimeFormat = ({
  name,
  label = '',
  defaultValue,
  placeholder,
  control,
  isRequired = false,
  type = 'text',
  conditions = {},
  onChange,
  hideLabel = false,
  isLabelCenter = false,
  isMultiline = false,
  isFormattedValue = false,
  inlineLabel = true,
  isNumberLeftAlign = false,
  isClearable = false,
  separator = 'between',
  position = '4/8' // 4 columns for label & 8 columns for field
}) => {
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  const formatTime = (value) => {
    // Ensure only numbers and colon are allowed
    value = value.replace(/[^0-9:]/g, '');

    // Split into hours and minutes
    const [hours = '', minutes = ''] = value.split(':');

    // Limit hours to 0-23 and minutes to 0-59
    const formattedHours = Math.min(Math.max(0, parseInt(hours, 10) || 0), 23)
      .toString()
      .padStart(2, '0');
    const formattedMinutes = Math.min(
      Math.max(0, parseInt(minutes, 10) || 0),
      59
    )
      .toString()
      .padStart(2, '0');

    return minutes === ''
      ? formattedHours
      : `${formattedHours}:${formattedMinutes}`;
  };

  return (
    <div
      className={`row justify-content-${separator} ${
        isLabelCenter ? 'align-items-center' : ''
      }`}>
      {!hideLabel && (
        <div
          className={
            inlineLabel
              ? `col-lg-${positionValue[0]}`
              : `col-lg-12 ${!inlineLabel ? 'mb-2' : ''}`
          }>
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
          render={({ field, fieldState: { error } }) => (
            <Fragment>
              {!isMultiline ? (
                <div className="position-relative w-100">
                  {isClearable && field?.value && (
                    <div
                      className="position-absolute bg-white top-50 end-0 translate-middle me-4 border-end d-flex justify-content-center align-items-center"
                      style={{ width: 25, height: '95%', cursor: 'pointer' }}
                      onClick={() => field.onChange('')}>
                      <i className="material-icons fs-5">close</i>
                    </div>
                  )}
                  <input
                    {...field}
                    id={name}
                    onChange={(e) => {
                      const value =
                        type === 'time'
                          ? formatTime(e.target.value)
                          : e.target.value;
                      if (onChange) {
                        onChange(
                          { ...e, target: { ...e.target, value } },
                          field.onChange
                        );
                      } else {
                        field.onChange(value);
                      }
                    }}
                    value={
                      isFormattedValue
                        ? numberFormat(field.value)
                        : (field.value ?? '')
                    }
                    type={type}
                    placeholder={placeholder}
                    className={`form-control ${
                      error?.message && 'border-danger'
                    } ${
                      type === 'number' && !isNumberLeftAlign
                        ? 'text-end'
                        : 'text-start'
                    }`}
                    {...conditions}
                  />
                </div>
              ) : (
                <textarea
                  {...field}
                  id={name}
                  onChange={
                    onChange
                      ? (e) => onChange(e, field.onChange)
                      : field.onChange
                  }
                  value={field?.value ?? ''}
                  rows={5}
                  type="text"
                  className="form-txtarea form-control"
                  placeholder={placeholder}
                  {...conditions}
                />
              )}
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </Fragment>
          )}
        />
      </div>
    </div>
  );
};

export default CustomTimeFormat;

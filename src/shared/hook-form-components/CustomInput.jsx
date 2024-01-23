import React, { Fragment, useMemo } from 'react';
import FormLabel from '../components/FormLabel';
import { Controller } from 'react-hook-form';
import { numberFormat } from '../utils/numberFormat';

const CustomInput = ({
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
  isMultiline = false,
  isFormattedValue = false,
  inlineLabel = true,
  isNumberLeftAlign = false,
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
  return (
    <div className={`row justify-content-${separator}`}>
      {!hideLabel && (
        <div
          className={inlineLabel ? `col-lg-${positionValue[0]}` : `col-lg-12 ${!inlineLabel ? 'mb-2' : ''}`}>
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
                <input
                  {...field}
                  id={name}
                  onChange={
                    onChange
                      ? (e) => onChange(e, field.onChange)
                      : field.onChange
                  }
                  value={
                    isFormattedValue
                      ? numberFormat(field.value)
                      : field.value ?? ''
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

export default CustomInput;


import React, { Fragment, useMemo } from 'react';
import FormLabel from '../common/FormLabel';
import { Controller } from 'react-hook-form';
import { numberFormat } from '../../tour-utils/numberFormat';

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
    <div className="row justify-content-between align-items-center">
      {(!hideLabel || !label) && (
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
          render={({ field, fieldState: { error } }) => (
            <Fragment>
              {!isMultiline ? (
                <input
                  {...field}
                  value={
                    isFormattedValue ? numberFormat(field.value) : field.value
                  }
                  onChange={
                    onChange
                      ? (e) => onChange(e, field.onChange)
                      : field.onChange
                  }
                  {...conditions}
                  id={name}
                  type={type}
                  className={`form-control ${
                    error?.message && 'border-danger'
                  } ${
                    type === 'number' && !isNumberLeftAlign
                      ? 'text-end'
                      : 'text-start'
                  }`}
                  placeholder={placeholder}
                />
              ) : (
                <textarea
                  {...field}
                  value={field?.value}
                  onChange={
                    onChange
                      ? (e) => onChange(e, field.onChange)
                      : field.onChange
                  }
                  id={name}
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


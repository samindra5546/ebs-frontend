import React, { Fragment } from 'react';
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
  labelCls = '',
  fieldCls = ''
}) => {
  return (
    <div className="row align-items-center">
      {!hideLabel && (
        <div
          className={
            labelCls ? labelCls : inlineLabel ? 'col-lg-4' : 'col-lg-12'
          }>
          <FormLabel title={label} id={name} required={isRequired} />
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
                  } ${type === 'number' && 'text-end'}`}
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


import React, { Fragment } from 'react';
import FormLabel from '../common/FormLabel';
import { Controller } from 'react-hook-form';

const CustomInput = ({
  name,
  label = '',
  defaultValue,
  placeholder,
  control,
  isRequired = false,
  type = 'text',
  conditions = {},
  hideLabel = false,
  isMultiline = false,
  inlineLabel = true
}) => {
  return (
    <div className="row align-items-center">
      {!hideLabel && (
        <div className={inlineLabel ? 'col-lg-4' : 'col-lg-12'}>
          <FormLabel title={label} required={isRequired} />
        </div>
      )}
      <div className={inlineLabel && !hideLabel ? 'col-lg-8' : 'col-lg-12'}>
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue}
          render={({ field, fieldState: { error } }) => (
            <Fragment>
              {!isMultiline ? (
                <input
                  {...field}
                  {...conditions}
                  type={type}
                  className={`form-control ${
                    error?.message && 'border-danger'
                  }`}
                  placeholder={placeholder}
                />
              ) : (
                <textarea
                  {...field}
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

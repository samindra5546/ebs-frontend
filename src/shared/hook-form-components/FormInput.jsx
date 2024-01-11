import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';

const FormInput = ({
  name,
  defaultValue,
  placeholder,
  control,
  type = 'text',
  isMultiline = false
}) => {
  return (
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
              type={type}
              className={`form-control ${error?.message && 'border-danger'}`}
              placeholder={placeholder}
            />
          ) : (
            <textarea
              {...field}
              id={name}
              rows={5}
              type="text"
              className="form-txtarea form-control"
              placeholder={placeholder}
            />
          )}
          {error && <p className="text-danger m-0">{error?.message}</p>}
        </Fragment>
      )}
    />
  );
};

export default FormInput;


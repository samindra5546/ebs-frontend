import React from 'react';
import { Controller } from 'react-hook-form';

export const AppSelectControlled = ({
  control,
  name,
  label,
  items,
  placeholder,
  isRequired,
  disabled,
  onChange = () => {}
}) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => {
        return (
          <div className="form-group mb-3 row">
            <label className="col-lg-4 col-form-label" htmlFor={name}>
              {label}
              {isRequired && <span className="text-danger">&nbsp;*</span>}
            </label>
            <div className="col-lg-6">
              <select
                className="form-select"
                id={name}
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  onChange(e);
                }}
                disabled={disabled}>
                <option value={0} hidden>
                  {placeholder || 'Select one'}
                </option>

                {items?.map(({ name, id }) => (
                  <option value={id} key={id}>
                    {name}
                  </option>
                ))}
              </select>
              {error && <p className="text-danger m-0">{error.message}</p>}
            </div>
          </div>
        );
      }}
    />
  );
};

import React from 'react';
import { Controller } from 'react-hook-form';

export const formControlStyles = {
  background: '#fff',
  lineHeight: '2.4',
  fontSize: '1rem',
  borderRadius: '0.625rem',
  display: 'block',
  width: '100%',
  height: '2.5rem',
  padding: '0.375rem 0.75rem',
  fontWeight: '400',
  color: '#000',
  border: '1px solid #9568ff',
  appearance: 'none',
  transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out'
};

export const AppTextarea = ({
  control,
  name,
  label,
  placeholder,
  rows,
  twoColumns,
  isRequired
}) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="form-group mb-3 row">
          <label
            style={{ height: 'fit-content' }}
            className={`${twoColumns ? 'col-lg-2' : 'col-lg-4'} col-form-label`}
            htmlFor={name}>
            {label}
            {isRequired && <span className="text-danger">&nbsp;*</span>}
          </label>
          <div className={`${twoColumns ? 'col-lg-9' : 'col-lg-6'}`}>
            <textarea
              style={Object.assign({}, formControlStyles, {
                height: null,
                resize: 'none'
              })}
              rows={rows}
              id={name}
              placeholder={placeholder}
              {...field}
            />
            {fieldState.error && (
              <p className="text-danger m-0">{fieldState.error.message}</p>
            )}
          </div>
        </div>
      )}
    />
  );
};

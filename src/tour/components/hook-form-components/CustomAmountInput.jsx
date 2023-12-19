import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';

const CustomAmountInput = ({
  control,
  name,
  label,
  value = 0,
  placeholder,
  defaultValue,
  isRequired = false,
  conditions = {},
  currency = 'BDT',
  children
}) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({ field, fieldState: { error } }) => (
        <Fragment>
          <div className="d-flex justify-content-between align-items-center gap-5">
            <div className="flex-fill d-flex align-items-center gap-2">
              <label
                className={`form-label fw-bold text-dark fs-5 mb-0`}
                htmlFor={name}
                style={{ fontSize: 19 }}>
                {label}
                {isRequired ? (
                  <span className="text-danger ps-1">*</span>
                ) : (
                  <span className="text-danger ps-1">&nbsp; &nbsp;</span>
                )}
              </label>
              {children}
            </div>
            <div className="flex-fill d-flex align-items-center gap-2">
              <input
                {...field}
                value={value ? value : field.value}
                id={name}
                className={`form-control text-end ${
                  error?.message && 'border-danger'
                }`}
                placeholder={placeholder}
                style={{ maxWidth: '220px' }}
                {...conditions}
              />
              <p className="mb-0">{currency}</p>
            </div>
          </div>
          {error && <p className="text-danger m-0">{error?.message}</p>}
        </Fragment>
      )}
    />
  );
};

export default CustomAmountInput;


import React, { useEffect } from 'react';

export const TourSmallTextDisplay = ({
  name,
  label,
  value,
  calculator,
  setValue,
  clearErrors,
  appendix,
  currency,
  register,
  errors
}) => {
  useEffect(() => {
    if (name && register) {
      register(name);
    }
  }, [name, register]);

  // useEffect(() => {
  //   if (value) {
  //     setValue && setValue(name, value)
  //     clearErrors && clearErrors([name])
  //     calculator && calculator(value)
  //   }
  // }, [value])
  return (
    <div className="form-group row mb-2">
      <div className="col-9 col-form-label d-flex gap-2 align-items-center justify-content-end">
        <label className="mb-0">{label}</label>
      </div>
      <div
        className="col-3 d-flex flex-column align-items-end justify-content-center"
        style={{ fontSize: '1rem' }}>
        <strong>
          {value >= 0 ? value : '--'}
          {appendix}
          {currency && ' ' + currency}
        </strong>
        {name && errors && (
          <p className="text-danger m-0 text-end fs-6">
            {errors?.[name]?.message}
          </p>
        )}
      </div>
    </div>
  );
};

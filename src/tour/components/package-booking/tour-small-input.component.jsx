import React from 'react';

export const TourSmallInput = ({
  name,
  label,
  currency,
  appendix,
  register,
  errors,
  onChange,
  isRequired
}) => {
  return (
    <div className="form-group row mb-2">
      <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
        <label
          style={{ alignSelf: 'flex-start' }}
          htmlFor={name}
          className="mb-0">
          {label}
          {isRequired && <span className="text-danger">&nbsp;*</span>}
        </label>
      </div>
      <div className="col-4" style={{ fontSize: '1rem' }}>
        <div className="d-flex align-items-start">
          <input
            type="text"
            className="form-control"
            style={{ textAlign: 'right' }}
            id={name}
            name={name}
            {...register(name, { onChange: onChange })}
          />
          
          {currency ? <strong className='text-end mt-2' style={{ width: "5ch" }}>{currency}</strong> : null}
          {appendix ? <strong className='text-end mt-2' style={{ width: "5ch" }}>{appendix}</strong> : null}
        </div>
        {errors && (
          <p className="text-danger m-0 text-end fs-6" style={{ width: "80%" }}>
            {errors?.[name]?.message}
          </p>
        )}
      </div>
    </div>
  );
};

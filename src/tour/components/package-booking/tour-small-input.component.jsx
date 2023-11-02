import React, { useEffect } from 'react'

export const TourSmallInput = ({
  name,
  label,
  register,
  errors,
  value,
  calculator,
  onChange
}) => {
  useEffect(() => {
    if (value) {
      calculator && calculator(value)
    }
  }, [value])

  return (
    <div className="form-group row mb-2">
      <div className="col-9 col-form-label d-flex gap-2 align-items-center justify-content-end">
        <label htmlFor={name} className="mb-0">
          {label}
        </label>
      </div>
      <div className="col-3" style={{ fontSize: '1rem' }}>
        <input
          type="text"
          className="form-control"
          style={{ textAlign: 'right' }}
          id={name}
          name={name}
          {...register(name, { onChange: onChange })}
        />
        {errors && (
          <p className="text-danger m-0 text-end fs-6">
            {errors?.[name]?.message}
          </p>
        )}
      </div>
    </div>
  )
}

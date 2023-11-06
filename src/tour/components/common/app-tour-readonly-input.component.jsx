import React from 'react';

export const AppTourReadonlyInput = ({
  label,
  data,
  isRequired,
  twoColumns,
  dimmed
}) => {
  return (
    <div className="form-group mb-3 row">
      <label
        className={`${twoColumns ? 'col-lg-2' : 'col-lg-4'} col-form-label`}>
        {label}
        {isRequired && <span className="text-danger">&nbsp;*</span>}
      </label>
      <div className={`${twoColumns ? 'col-lg-9' : 'col-lg-6'}`}>
        <div
          className={`form-control fs-6 d-flex align-items-center text-truncate`}
          {...(dimmed && { style: { backgroundColor: '#e9ecef' } })}>
          {data}
        </div>
      </div>
    </div>
  );
};

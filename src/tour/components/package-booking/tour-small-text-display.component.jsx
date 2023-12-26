import React from 'react';

export const TourSmallTextDisplay = ({
  label,
  value,
  appendix,
  currency,
  isRequired
}) => {
  return (
    <div className="form-group row mb-2">
      <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
        <label className="mb-0">
          {label}
          {isRequired && <span className="text-danger">&nbsp;*</span>}
        </label>
      </div>
      <div
        className="col-4 d-flex align-items-center"
        style={{ fontSize: '1rem', cursor: 'default' }}>
        <div
          className="form-control fs-6 d-flex align-items-center justify-content-end text-truncate"
          style={{ backgroundColor: '#e9ecef' }}>
          {typeof value === 'string'
            ? value
            : value != null && value >= 0
            ? value
            : null}
        </div>
        {currency ? (
          <strong className="text-end" style={{ width: '5ch' }}>
            {currency}
          </strong>
        ) : null}
        {appendix ? (
          <strong className="text-end" style={{ width: '5ch' }}>
            {appendix}
          </strong>
        ) : null}
      </div>
    </div>
  );
};


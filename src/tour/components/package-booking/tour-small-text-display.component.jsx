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
      <div className="col-9 col-form-label d-flex gap-2 align-items-center justify-content-end">
        <label className="mb-0">
          {label}
          {isRequired && <span className="text-danger">&nbsp;*</span>}
        </label>
      </div>
      <div
        className="col-3 d-flex flex-column align-items-end justify-content-center"
        style={{ fontSize: '1rem' }}>
        <strong>
          {value != null && value >= 0 ? value : null}
          {appendix && ' ' + appendix}
          {currency && ' ' + currency}
        </strong>
      </div>
    </div>
  );
};

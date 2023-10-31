import React from "react";

export const TourSmallTextDisplay = ({ label, value, appendix, currency }) => {
  return (
    <div className="form-group row mb-2">
      <div className="col-9 col-form-label d-flex gap-2 align-items-center justify-content-end">
        <label className="mb-0">{label}</label>
      </div>
      <div
        className="col-3 d-flex align-items-center justify-content-end"
        style={{ fontSize: "1rem" }}
      >
        <strong>
          {value}
          {appendix}
          {currency && " " + currency}
        </strong>
      </div>
    </div>
  );
};

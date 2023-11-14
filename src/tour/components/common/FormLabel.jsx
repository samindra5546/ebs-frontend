import React from 'react';

const FormLabel = ({ title = '', required = false, xl = false }) => {
  return (
    <label
      className={`form-label fw-bold text-black-50 ${xl ? '' : 'fs-5'} mb-0`}
      style={{ fontSize: 19 }}>
      {title}
      {required && <span className="text-danger ps-1">*</span>}
    </label>
  );
};

export default FormLabel;

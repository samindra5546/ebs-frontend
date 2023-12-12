import React from 'react';

const FormLabel = ({ title = '', id, required = false, xl = false }) => {
  return (
    <label
      className={`form-label fw-bold text-dark ${xl ? '' : 'fs-5'} mb-0`}
      htmlFor={id}
      style={{ fontSize: 19 }}>
      {title}
      {required ? (
        <span className="text-danger ps-1">*</span>
      ) : (
        <span> &nbsp; &nbsp;</span>
      )}
    </label>
  );
};

export default FormLabel;


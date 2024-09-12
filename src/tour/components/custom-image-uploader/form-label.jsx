import React from 'react';

const FormLabel = ({
  title = '',
  id,
  required = false,
  xl = false,
  style = {}
}) => {
  return (
    <label
      className={`form-label fw-normal text-secondary ${xl ? '' : 'fs-5'} mb-0`}
      htmlFor={id}
      style={{ fontSize: 19 }}>
      <span style={style}>{title}</span>

      {required && <span className="text-danger ps-1">*</span>}
    </label>
  );
};

export default FormLabel;

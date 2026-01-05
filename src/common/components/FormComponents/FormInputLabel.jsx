import React from 'react';

const FormInputLabel = ({ label = '', inputName = '', required = false }) => {
  return (
    <label className="col-form-label fs-5" htmlFor={`input-${inputName}`}>
      {label}
      {required ? <span className="text-danger ms-1">*</span> : ''}
    </label>
  );
};

export default FormInputLabel;

import React from "react";

const FormInputLabel = ({ label = "", inputName = "", required = false }) => {
  return (
    <label className="col-form-label" htmlFor={`input-${inputName}`}>
      {label}
      {required && <span className="text-danger"> *</span>}
      {" :"}
    </label>
  );
};

export default FormInputLabel;

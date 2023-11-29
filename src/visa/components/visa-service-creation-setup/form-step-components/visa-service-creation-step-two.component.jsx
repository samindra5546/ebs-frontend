import React from 'react';
import { CustomSelect } from '../../../../tour/components/hook-form-components';

export const VisaServiceCreationStepTwo = ({
  formData = {},
  setFormData = () => {},
  prevStep = () => {}
}) => {
  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Visa Guidelines</h4>
      </div>
      <div className="card-body">
        <div className="form-validation">
          <div className="row">
            <div className="col-xl-6"></div>
            <div className="col-xl-6"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

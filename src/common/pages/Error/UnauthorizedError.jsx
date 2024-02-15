import React from 'react';
import { useNavigate } from 'react-router-dom';

const ErrorButton = ({ onClick, icon, label }) => (
  <button
    className="btn btn-primary d-flex align-items-center gap-1"
    onClick={onClick}>
    <i className="material-icons d-block">{icon}</i>
    <span>{label}</span>
  </button>
);

const UnauthorizedError = () => {
  const navigate = useNavigate();

  const navigateHome = () => navigate('/');
  const navigateBack = () => navigate(-1);

  return (
    <div className="container">
      <div className="error-page d-flex justify-content-center align-items-center">
        <div className="text-center form-input-content">
          <h1 className="error-text fw-bold">403</h1>
          <h4>
            <i className="fa fa-exclamation-triangle text-warning"></i> You do
            not have permission to access the requested page.
          </h4>
          <div className="mt-3 d-flex gap-4 justify-content-center">
            <ErrorButton
              onClick={navigateHome}
              icon="home"
              label="Back to Home"
            />
            <ErrorButton
              onClick={navigateBack}
              icon="arrow_back"
              label="Back to Previous"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedError;

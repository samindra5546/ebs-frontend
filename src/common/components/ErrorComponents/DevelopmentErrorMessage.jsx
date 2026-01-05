import React from 'react';
import { useRouteError } from 'react-router-dom';

const DevelopmentErrorMessage = () => {
  const {
    stack = 'Please review application logs for detailed information.',
    message = 'An unexpected error occurred.'
  } = useRouteError() ?? {};

  return (
    <div className="container mt-5">
      <div className="text-warning fw-bold">
        <i className="bi bi-exclamation-triangle-fill fs-3 me-2"></i>
        <span className="fs-3">{message}</span>
      </div>
      {!!stack && (
        <div className="text-danger mt-3">
          <pre className="fs-6">{stack}</pre>
        </div>
      )}
    </div>
  );
};

export default DevelopmentErrorMessage;

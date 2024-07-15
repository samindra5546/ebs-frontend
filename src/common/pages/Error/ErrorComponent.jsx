import React from 'react';
import { useRouteError } from 'react-router-dom';
import { ON_PRODUCTION } from '../../../constants/envVariables';

const ErrorComponent = () => {
  if (ON_PRODUCTION) {
    return (
      <div className="container">
        <div className="d-flex align-items-center gap-4 text-danger fw-bold mt-4">
          <p className="fs-1 m-0">
            <i className="bi bi-file-earmark-break"></i>
          </p>
          <p className="fs-3 m-0">Oops! Something went wrong.</p>
        </div>
        <p className="fs-5 mt-2">Please try reloading the page.</p>
        <p className="fs-6 mt-1">
          If the problem persists, contact support for assistance.
          <br />
          Thank you for your patience.
        </p>
      </div>
    );
  }

  // Extract router error and show in dev env
  const {
    stack = 'Please review application logs for detailed information.',
    message = 'An unexpected error occurred.'
  } = useRouteError() ?? {};

  return (
    <div className="container">
      <p className="fs-3 fw-bold text-warning mt-4">
        <i className="bi bi-exclamation-triangle-fill me-2"></i>
        {message}
      </p>
      {!!stack && (
        <div className="text-danger mt-2">
          <pre className="fs-6">{stack}</pre>
        </div>
      )}
    </div>
  );
};

export default ErrorComponent;

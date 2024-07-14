import React, { useEffect, useState } from 'react';
import { useRouteError } from 'react-router-dom';
import { ON_PRODUCTION } from '../../../constants/envVariables';

const ErrorComponent = () => {
  if (ON_PRODUCTION) {
    const [countdown, setCountdown] = useState(5);

    useEffect(() => {
      const timer = setInterval(() => {
        setCountdown((prevCountdown) => prevCountdown - 1);
      }, 1000);

      return () => clearInterval(timer);
    }, []);

    useEffect(() => {
      if (countdown === 0) {
        window?.location?.reload();
      }
    }, [countdown]);

    return (
      <div className="p-4">
        <div className="d-flex align-items-center gap-2 text-danger fw-bold">
          <i className="bi bi-file-earmark-break fs-1"></i>
          <p className="fs-3 m-0">Oops! Something went wrong.</p>
        </div>
        <p className="mt-3 fs-5">
          The page will reload in <strong>{countdown}</strong> seconds.
        </p>

        <button
          className="btn btn-primary mt-1"
          onClick={() => window?.location?.reload()}>
          Reload Now
        </button>
        <p className="fs-6 mt-4 fw-bold">
          If the problem persists, contact support for assistance.
          <br />
          Thank you for your patience.
        </p>
      </div>
    );
  }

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

export default ErrorComponent;

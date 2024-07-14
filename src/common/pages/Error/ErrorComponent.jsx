import React, { useEffect } from 'react';
import { ON_PRODUCTION } from '../../../constants/envVariables';

import { useState } from 'react';
import { useRouteError } from 'react-router-dom';
import OppsImage from '../../../../src/images/background/oops.svg';

const ErrorComponent = () => {
  if (!ON_PRODUCTION) {
    return <ProductionError />;
  } else {
    return <DevelopmentError />;
  }
};

// production environment error
function ProductionError() {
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
    <div className="container vh-100">
      <div className="row h-100 align-items-center justify-content-center">
        <div className="col-sm-12 col-md-6">
          <img className="img-fluid" src={OppsImage} alt="404" />
        </div>

        <div className="col-sm-12 col-md-6">
          <div className="p-4">
            <div className="d-flex align-items-center gap-2 flex-wrap fw-bold">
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
        </div>
      </div>
    </div>
  );
}

// production environment error
function DevelopmentError() {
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
}

export default ErrorComponent;

import React, { useEffect, useState } from 'react';
import OppsImage from '../../../../src/images/background/oops.svg';
import ErrorButton from './ErrorButton';

const ProductionErrorMessage = () => {
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    if (!window?.location) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 0) return prev - 1;
        clearInterval(timer);
        return 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (window?.location && countdown <= 0) {
      window.location.reload();
    }
  }, [countdown]);

  const handlePageReload = () => {
    window?.location?.reload();
  };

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

            {!!window?.location && (
              <p className="mt-3 fs-5">
                {countdown <= 0 ? (
                  <strong>Reloading page now...</strong>
                ) : (
                  <span>
                    The page will reload in <strong>{countdown}</strong>{' '}
                    seconds.
                  </span>
                )}
              </p>
            )}

            <ErrorButton
              onClick={handlePageReload}
              icon="refresh"
              label="Reload Now"
            />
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
};

export default ProductionErrorMessage;

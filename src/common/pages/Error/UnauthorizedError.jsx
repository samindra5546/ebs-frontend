import React from 'react';
import { useNavigate } from 'react-router-dom';
import forbiddenImage from '../../../../src/images/background/forbidden.svg';
import ErrorButton from '../../components/ErrorComponents/ErrorButton';

const UnauthorizedError = () => {
  const navigate = useNavigate();

  const navigateHome = () => navigate('/');
  const navigateBack = () => navigate(-1);

  return (
    <div className="container">
      <div className="error-page d-flex justify-content-center align-items-center">
        <div className="w-100 row align-items-center">
          <div className="col-sm-12 col-md-6">
            <img
              className="img-fluid w-100 h-100"
              src={forbiddenImage}
              alt="404"
            />
          </div>

          <div className="col-sm-12 col-md-6 d-flex flex-column gap-4 justify-content-e align-items-between text-end">
            <div className="d-flex flex-column gap-2 text-content">
              <h4>Access Denied!</h4>
              <p>
                Sorry, You do not have the permissions to view this page. If you
                believe this is an error, please contact the site administrator.
              </p>
            </div>

            <div className="d-flex justify-content-end flex-wrap gap-4">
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
    </div>
  );
};

export default UnauthorizedError;

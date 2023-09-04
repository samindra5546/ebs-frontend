import React from "react";

const ErrorComponent = () => {
  return (
    <div className="container">
      <div className="row justify-content-center align-items-center ">
        <div className="col-md-7">
          <div className="form-input-content text-center error-page">
            <h1 className="error-text fw-bold">404</h1>
            <h4>
              <i className="fa fa-exclamation-triangle text-warning" /> The page
              you were looking for is not found!
            </h4>
            <p>You may have mistyped the address or the page may have moved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ErrorComponent;

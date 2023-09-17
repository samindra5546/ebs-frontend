import React from "react";
import { useRouteError } from "react-router-dom";
import { ON_PRODUCTION } from "../../../constants/envVariables";

const ErrorComponent = () => {
  const { stack = "", message = "" } = useRouteError();

  return (
    <div className="container">
      <div className="d-flex justify-content-center align-items-center ">
        <div className="form-input-content error-page">
          <p className="fw-bold fs-3 py-4">
            <i className="fa fa-exclamation-triangle text-warning" />{" "}
            {ON_PRODUCTION ? "Something went wrong!" : message}
          </p>
          {!ON_PRODUCTION && !!stack && <p className="text-danger">{stack}</p>}
        </div>
      </div>
    </div>
  );
};

export default ErrorComponent;

import React from "react";
import { useRouteError } from "react-router-dom";
import { onProduction } from "../../../helper/API";

const ErrorComponent = () => {
  const { stack = "", message = "" } = useRouteError();

  return (
    <div className="container">
      <div className="d-flex justify-content-center align-items-center ">
        <div className="form-input-content error-page">
          <h4 className="fw-bold py-4">
            <i className="fa fa-exclamation-triangle text-warning" />{" "}
            {onProduction ? "Something went wrong!" : message}
          </h4>
          {!onProduction && !!stack && <p className="text-danger">{stack}</p>}
        </div>
      </div>
    </div>
  );
};

export default ErrorComponent;

import React from "react";
import { useNavigate } from "react-router-dom";

const Error404 = () => {
  const navigate = useNavigate();

  return (
    <div className="authincation ">
      <div className="container">
        <div className="row justify-content-center h-100 align-items-center ">
          <div className="col-md-7">
            <div className="form-input-content text-center error-page">
              <h1 className="error-text fw-bold">404</h1>
              <h4>
                <i className="fa fa-exclamation-triangle text-warning" /> The
                page you were looking for is not found!
              </h4>
              <p>
                You may have mistyped the address or the page may have moved.
              </p>
              <div className="d-flex gap-4 justify-content-center">
                <button
                  className="btn btn-primary d-flex align-items-center gap-1"
                  onClick={() => navigate("/")}
                >
                  <i className="material-icons d-block">home</i>
                  <span>Back to Home</span>
                </button>
                <button
                  className="btn btn-primary d-flex align-items-center gap-1"
                  onClick={() => navigate(-1)}
                >
                  <i className="material-icons d-block">arrow_back</i>
                  <span>Back to Previous</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Error404;

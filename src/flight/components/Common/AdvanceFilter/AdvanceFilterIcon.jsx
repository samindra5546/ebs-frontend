import React from "react";

const AdvanceFilterIcon = ({ show, handleShow, handleClose }) => {
  return (
    <div>
      {!show && (
        <div
          className="d-flex justify-content-center align-items-center rounded-1 bg-primary px-2 py-2"
          onClick={handleShow}
        >
          <i className="fa fa-filter text-white fs-5 d-block" role="button"></i>
        </div>
      )}
      {show && (
        <div
          className="d-flex justify-content-center align-items-center rounded-1 bg-danger px-2 py-2"
          onClick={handleClose}
        >
          <i className="fa fa-x text-white fs-5 d-block" role="button"></i>
        </div>
      )}
    </div>
  );
};

export default AdvanceFilterIcon;

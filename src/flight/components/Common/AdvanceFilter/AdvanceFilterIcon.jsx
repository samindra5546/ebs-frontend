import React from "react";

const AdvanceFilterIcon = ({ show, handleShow, handleClose }) => {
  return (
    <div>
      {!show && (
        <div
          className="d-flex justify-content-center align-items-center rounded-pill bg-primary p-2"
          onClick={handleShow}
        >
          <i className="fa fa-filter text-white fs-5 d-block" role="button"></i>
        </div>
      )}
      {show && (
        <div
          className="d-flex justify-content-center align-items-center rounded-pill bg-danger p-2"
          onClick={handleClose}
        >
          <i className="fa fa-x text-white fs-5 d-block" role="button"></i>
        </div>
      )}
    </div>
  );
};

export default AdvanceFilterIcon;

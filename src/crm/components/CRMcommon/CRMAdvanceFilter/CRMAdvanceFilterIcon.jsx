import React from 'react';

const CRMAdvanceFilterIcon = ({ show, handleShow, handleClose }) => {
  return (
    <div>
      {!show && (
        <div
          className="d-flex justify-content-center align-items-center rounded-1 bg-primary action-btn-rounded"
          onClick={handleShow}>
          <i className="fa fa-filter text-white fs-5 d-block" role="button"></i>
        </div>
      )}
      {show && (
        <div
          className="d-flex justify-content-center align-items-center rounded-1 bg-danger action-btn-rounded"
          onClick={handleClose}>
          <i className="fa fa-times text-white fs-5 d-block" role="button"></i>
        </div>
      )}
    </div>
  );
};

export default CRMAdvanceFilterIcon;

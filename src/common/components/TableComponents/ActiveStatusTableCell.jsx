import React from 'react';

const ActiveStatusTableCell = ({ isActive }) => {
  return (
    <div>
      {isActive ? (
        <div className="d-flex align-items-center">
          <i className="fa fa-circle text-success me-1"></i> Active
        </div>
      ) : (
        <div className="d-flex align-items-center">
          <i className="fa fa-circle text-danger me-1"></i> Inactive
        </div>
      )}
    </div>
  );
};

export default ActiveStatusTableCell;

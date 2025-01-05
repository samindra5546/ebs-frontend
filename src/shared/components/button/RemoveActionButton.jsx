import React from 'react';

const RemoveActionButton = ({ onClick, disabled }) => {
  return (
    <button
      type="button"
      className="btn btn-danger shadow btn-xs sharp position-absolute"
      style={{
        right: '1.4rem',
        top: '7px'
      }}
      onClick={onClick}
      disabled={disabled}>
      <i className="fa fa-trash"></i>
    </button>
  );
};

export default RemoveActionButton;

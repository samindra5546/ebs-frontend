import React from 'react';
import { AiOutlineClose } from 'react-icons/ai';

const CommonFormLayout = ({ children, title, closeBtn, reset }) => {
  return (
    <>
      <div className="d-flex justify-content-between">
        <h4>{title}</h4>
        <button
          onClick={() => {
            closeBtn();
            reset && reset();
          }}
          className="btn btn-danger shadow sharp">
          <AiOutlineClose className="fs-3" />
        </button>
      </div>
      <div className="mt-3">{children}</div>
    </>
  );
};

export default CommonFormLayout;


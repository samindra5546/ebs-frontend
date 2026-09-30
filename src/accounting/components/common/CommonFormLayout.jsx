// --- third-party packages ---
import React from 'react';
import { AiOutlineClose } from 'react-icons/ai';

const CommonFormLayout = ({ children, title, closeBtn, reset }) => {
  return (
    <>
      <div className="d-flex justify-content-between">
        <h4 data-testid="form-title">{title}</h4>
        <button
          // Icon-only, so it needs an accessible name of its own.
          aria-label="Close"
          data-testid="form-close"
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

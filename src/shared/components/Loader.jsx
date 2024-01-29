import React from 'react';
import { Modal } from 'react-bootstrap';

const Loader = ({ isFullScreen = false }) => {
  return isFullScreen ? (
    <Modal show fullscreen>
      <Modal.Body className="d-flex justify-content-center align-items-center">
        <LoaderComp />
      </Modal.Body>
    </Modal>
  ) : (
    <LoaderComp />
  );
};

const LoaderComp = () => {
  return (
    <div className="w-100 d-flex justify-content-center align-items-center gap-3 p-3 text-center">
      <div className="spinner-border text-primary" role="status"></div>

      <span
        className="d-inline-block p-1"
        style={{ fontSize: '16px', color: '#9568ff' }}>
        Loading...
      </span>
    </div>
  );
};

export default Loader;


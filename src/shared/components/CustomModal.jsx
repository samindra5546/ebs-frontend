import React from 'react';
import { Modal } from 'react-bootstrap';

function CustomModal({ showModal, onClose, children, title }) {
  return (
    <Modal
      show={showModal}
      onHide={onClose}
      backdrop="static"
      // centered
      size="xl">
      <Modal.Header closeButton>
        <h3 className="my-2">{title}</h3>
      </Modal.Header>
      <Modal.Body
        style={{ maxHeight: 'calc(100vh - 100px)', overflowY: 'auto' }}>
        {children}
      </Modal.Body>
    </Modal>
  );
}

export default CustomModal;

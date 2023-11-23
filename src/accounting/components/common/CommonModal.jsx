import React from "react";
import { Modal } from "react-bootstrap";

const CommonModal = ({
  show,
  children,
  size,
  onClose,
}) => {
 
  return (
    <Modal
      show={show}
      onHide={onClose}
      size={size ? size : 'md'}
      aria-labelledby="contained-modal-title-vcenter"
      centered
      keyboard={false}
      backdrop="static"
    >
      <Modal.Body>{children}</Modal.Body>
    </Modal>
  )
};

export default CommonModal;

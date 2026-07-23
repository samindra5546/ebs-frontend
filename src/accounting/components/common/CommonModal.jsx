import React from 'react';
import { Modal } from 'react-bootstrap';

const CommonModal = ({
  show,
  children,
  size,
  onClose,
  style,
  className,
  bodyClassName = '',
  fullscreen = false,
  title = '',
  showCloseButton = false
}) => {
  return (
    <Modal
      className={className}
      show={show}
      onHide={onClose}
      size={size ? size : 'md'}
      aria-labelledby="contained-modal-title-vcenter"
      centered
      keyboard={false}
      backdrop="static"
      style={style}
      fullscreen={fullscreen}>
      {showCloseButton && (
        <Modal.Header closeButton={showCloseButton}>
          {title && <Modal.Title>{title}</Modal.Title>}
        </Modal.Header>
      )}
      <Modal.Body className={bodyClassName}>{children}</Modal.Body>
    </Modal>
  );
};

export default CommonModal;

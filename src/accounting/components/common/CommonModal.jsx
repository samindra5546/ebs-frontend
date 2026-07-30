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
  showCloseButton = false,
  // Opt-in Escape-to-close. Defaults to false so every existing caller keeps
  // the previous hard-coded `keyboard={false}` / static-backdrop behaviour
  // (forms that must not be dismissed accidentally). Only screens that
  // explicitly want keyboard dismissal pass this.
  closeOnEscape = false
}) => {
  return (
    <Modal
      className={className}
      show={show}
      onHide={onClose}
      size={size ? size : 'md'}
      aria-labelledby="contained-modal-title-vcenter"
      centered
      keyboard={closeOnEscape}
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

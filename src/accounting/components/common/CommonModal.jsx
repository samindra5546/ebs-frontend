// --- third-party packages ---
import React, { useCallback } from 'react';
import { Modal } from 'react-bootstrap';

const CommonModal = ({
  show,
  children,
  size,
  onClose,
  style,
  className,
  // Optional class on the .modal-dialog itself - where Bootstrap's width
  // lives (`className` lands on the outer .modal). E.g. 'modal-widest'.
  dialogClassName,
  bodyClassName = '',
  fullscreen = false,
  title = '',
  showCloseButton = false,
  // Opt-in Escape-to-close. Defaults to false so every existing caller keeps
  // the previous hard-coded `keyboard={false}` / static-backdrop behaviour
  // (forms that must not be dismissed accidentally). Only screens that
  // explicitly want keyboard dismissal pass this.
  closeOnEscape = false,
  // e2e hook on the .modal element; override when two can be open at once.
  testId = 'modal'
}) => {
  // Confirmation dialogs get initial focus on their primary (affirmative)
  // action, per the design rules. A modal that contains real form fields is
  // deliberately left alone — stealing focus onto a submit button there would
  // be a behaviour regression, not an improvement.
  const focusPrimaryIfConfirmation = useCallback((dialogNode) => {
    const dialog = dialogNode?.closest?.('.modal') ?? dialogNode;
    if (!dialog) return;
    const hasFormFields = dialog.querySelector(
      'input:not([type="hidden"]), textarea, select, [contenteditable="true"]'
    );
    if (hasFormFields) return;
    dialog.querySelector('.btn-primary:not(:disabled)')?.focus();
  }, []);

  const hasHeader = !!showCloseButton || !!title;

  return (
    <Modal
      className={className}
      show={show}
      onHide={onClose}
      size={size ? size : 'md'}
      role="dialog"
      aria-labelledby="contained-modal-title-vcenter"
      centered
      keyboard={closeOnEscape}
      backdrop="static"
      style={style}
      onEntered={focusPrimaryIfConfirmation}
      fullscreen={fullscreen}
      dialogClassName={dialogClassName}
      data-testid={testId}>
      {hasHeader && (
        <Modal.Header closeButton={showCloseButton}>
          {title && (
            <Modal.Title
              id="contained-modal-title-vcenter"
              data-testid={`${testId}-title`}>
              {title}
            </Modal.Title>
          )}
        </Modal.Header>
      )}
      <Modal.Body className={bodyClassName} data-testid={`${testId}-body`}>
        {children}
      </Modal.Body>
    </Modal>
  );
};

export default CommonModal;

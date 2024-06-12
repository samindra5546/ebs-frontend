import React from 'react';
import { Modal } from 'react-bootstrap';
import MailConfiguration from '../../../shared/components/MailConfiguration';

const CustomMailModal = ({
  mailData,
  showModal,
  // setShowModal,
  onSubmit = () => {},
  onClose = () => {}
}) => {
  return (
    <div>
      <Modal
        show={showModal}
        onHide={onClose}
        backdrop="static"
        centered
        size="xl">
        <Modal.Header closeButton>
          <h3 className="my-2">Send Email</h3>
        </Modal.Header>
        <Modal.Body
          style={{ maxHeight: 'calc(100vh - 100px)', overflowY: 'auto' }}>
          <div>
            <MailConfiguration
              mailData={mailData}
              showModal={showModal}
              onSubmit={onSubmit}
              onClose={onClose}
            />
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default CustomMailModal;


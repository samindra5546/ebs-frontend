import React from 'react';
import { Modal } from 'react-bootstrap';
import { IoIosCloseCircleOutline } from 'react-icons/io';

const RemarksModal = ({ showModal, setShowModal, modalData }) => {
  return (
    <Modal
      show={showModal}
      size="lg"
      data
      onEscapeKeyDown={() => setShowModal(false)}>
      <Modal.Header>
        <Modal.Title>Remarks</Modal.Title>
        <IoIosCloseCircleOutline
          onClick={() => setShowModal(false)}
          style={{
            width: '32px',
            height: '32px',
            color: 'red',
            cursor: 'pointer'
          }}
        />
      </Modal.Header>
      <Modal.Body
        className="modal-body-scrollable "
        style={{
          maxHeight: 'calc(100vh - 200px)',
          overflowY: 'auto',
          overflowX: 'hidden',
          width: '100%',
          whiteSpace: 'normal',
          wordWrap: 'break-word'
        }}>
        <div className="border border-2 rounded-3 p-2">{modalData}</div>
      </Modal.Body>
    </Modal>
  );
};

export default RemarksModal;

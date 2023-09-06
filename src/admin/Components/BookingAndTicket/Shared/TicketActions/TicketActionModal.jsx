import React from "react";
import { Modal } from "react-bootstrap";
import TicketImportByPNR from "./TicketImportByPNR";

const TicketActionModal = ({ actionType, handleClose, bookingId }) => {
  console.log(actionType);

  return (
    <Modal
      show={!!actionType}
      onHide={handleClose}
      aria-labelledby="download-eticker-preview-modal"
      centered
      size="xl"
    >
      <Modal.Header closeButton></Modal.Header>
      <Modal.Body>
        <TicketImportByPNR bookingId={bookingId} />
      </Modal.Body>
    </Modal>
  );
};

export default TicketActionModal;

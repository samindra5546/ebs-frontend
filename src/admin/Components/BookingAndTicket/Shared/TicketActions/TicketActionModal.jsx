import React from "react";
import { Modal } from "react-bootstrap";
import TicketImportByPNR from "./Actions/TicketImportByPNR";
import TicketManualRefund from "./Actions/TicketManualRefund";

const getModalSize = (actionType) => {
  switch (actionType) {
    case "REFUNDEDMANUAL":
      return "md";

    default:
      return "xl";
  }
};

const getModalActionComponent = (actionType) => {
  switch (actionType) {
    case "REFUNDEDMANUAL":
      return TicketManualRefund;

    default:
      return TicketImportByPNR;
  }
};

const TicketActionModal = ({ actionType, handleClose, bookingId }) => {
  const modalSize = getModalSize(actionType);
  const ActionComponent = getModalActionComponent(actionType);

  return (
    <Modal show={!!actionType} onHide={handleClose} centered size={modalSize}>
      <Modal.Header closeButton></Modal.Header>
      <Modal.Body className="ticket-action-modal-body-container">
        <ActionComponent bookingId={bookingId} />
      </Modal.Body>
    </Modal>
  );
};

export default TicketActionModal;

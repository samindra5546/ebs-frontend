import { useQuery } from "@tanstack/react-query";
import React from "react";
import { Modal } from "react-bootstrap";
import ReIssueInvoice from "../../../Invoices/ReIssueInvoice";

const EditInvoicePopup = ({ open, handleClose, bookingInvoiceId }) => {
  const {
    data: { data: invoiceData = {} } = {},
    isLoading: getInvoiceByIdLoading,
  } = useQuery(
    [`/api/AllTicket/GetInvoiceById/${bookingInvoiceId}`, bookingInvoiceId],
    {
      enabled: !!bookingInvoiceId,
      cacheTime: 0,
    },
  );

  console.log(invoiceData);
  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="invoice-edit"
      centered
      size="xl"
    >
      <Modal.Header closeButton>
        <Modal.Title id="invoice-edit">Edit Invoice</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <ReIssueInvoice />
      </Modal.Body>
    </Modal>
  );
};

export default EditInvoicePopup;

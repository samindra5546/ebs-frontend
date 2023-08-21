import React from "react";
import { Modal } from "react-bootstrap";
import CustomTable from "../../../../Common/TableComponents/CustomTable";

const EditETicket = ({
  open = false,
  handleClose = console.log,
  passengerInfo,
}) => {
  const columns = [
    {
      field: "bookingPassengerId",
      headerName: "Id",
      headerClasses: "w-5",
    },
    {
      field: "passengerName",
    },
    {
      field: "type",
    },
    {
      field: "ticketIssueDate",
    },
    {
      field: "emial",
    },
    {
      field: "phone",
    },
  ];

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="edit-eticker-preview-modal"
      centered
      size="xl"
    >
      <Modal.Header closeButton>
        <Modal.Title id="edit-eticker-preview-modal" className="d-flex gap-3">
          Edit E-Ticket
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="m-0 p-0">
        <div className="m-3">
          <CustomTable columns={columns} data={passengerInfo} />
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default EditETicket;

import React, { useRef } from "react";
import { Modal } from "react-bootstrap";
import { useReactToPrint } from "react-to-print";
import TicketCopy from "../../../../../Pages/Reports/TicketCopy";

const DownloadETicket = ({
  open = false,
  handleClose = console.log,
  ticketData,
}) => {
  const printRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => printRef?.current,
  });

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="download-eticker-preview-modal"
      centered
      size="xl"
    >
      <Modal.Header closeButton>
        <Modal.Title
          id="download-eticker-preview-modal"
          className="d-flex gap-3"
        >
          <button className="btn btn-primary">Download</button>
          <button className="btn btn-primary" onClick={handlePrint}>
            Print
          </button>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="m-0 p-0">
        <div className="d-flex justify-content-center mt-5 mb-5">
          <TicketCopy ref={printRef} ticketData={ticketData} />
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default DownloadETicket;

import { useState } from "react";
import { Modal } from "react-bootstrap";
import { useReactToPrint } from "react-to-print";
import { exportPdfAndSaveAsync } from "../../../../../../utilities/exportPdfUtils";

const DownloadETicket = ({
  open = false,
  handleClose = console.log,
  bookingId = "",
  ticketInvoice,
  printRef,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handlePrint = useReactToPrint({
    content: () => printRef?.current,
  });

  const handleDownloadPdf = async () => {
    setIsDownloading(true);

    await exportPdfAndSaveAsync(
      printRef,
      `E-Ticket of Booking ID ${bookingId}`,
    );

    setIsDownloading(false);
  };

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
          <button
            className="btn btn-primary"
            disabled={isDownloading}
            onClick={handleDownloadPdf}
          >
            Download
          </button>
          <button className="btn btn-primary" onClick={handlePrint}>
            Print
          </button>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="m-0 p-0">{ticketInvoice}</Modal.Body>
    </Modal>
  );
};

export default DownloadETicket;

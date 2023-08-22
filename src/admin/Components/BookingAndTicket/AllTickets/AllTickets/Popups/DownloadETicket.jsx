import html2pdf from "html3pdf";
import { useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import { useReactToPrint } from "react-to-print";
import TicketCopy from "../../../../../Pages/Reports/TicketCopy";

const DownloadETicket = ({
  open = false,
  handleClose = console.log,
  ticketData,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const printRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => printRef?.current,
  });

  // letter page size
  let pageHeight = 1100;
  let pageWidth = 850;

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    const element = printRef.current;
    let opt = {
      margin: [0, -0.08],
      filename: `E-Ticket Invoice for Booking ${ticketData?.bookingId}`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: {
        scrollX: 0,
        scrollY: 0,
        quality: 3,
        scale: 2,
      },
      jsPDF: {
        unit: "pt",
        format: [pageHeight, pageWidth],
        orientation: "portrait",
      },
      pagebreak: { mode: "css", avoid: "div" },
    };

    // New Promise-based usage:
    await html2pdf().set(opt).from(element).toPdf().save();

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
      <Modal.Body className="m-0 p-0">
        <div className="d-flex justify-content-center">
          <TicketCopy ref={printRef} ticketData={ticketData} />
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default DownloadETicket;

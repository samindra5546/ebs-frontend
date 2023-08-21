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

  const handleDownloadPdf = async ({ recursion = false }) => {
    setIsDownloading(true);
    const element = printRef.current;
    let opt = {
      margin: [0, -0.08],
      filename: `E-Ticket Invoice for Booking ${ticketData?.bookingId}`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 1 },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["avoid-all", "css", "legacy"] },
    };

    // New Promise-based usage:
    const pdf = html2pdf().set(opt).from(element);

    if (recursion) {
      await pdf.save();
      setIsDownloading(false);
    } else {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      handleDownloadPdf({ recursion: true });
    }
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
        <div className="d-flex justify-content-center mt-5 mb-5">
          <TicketCopy ref={printRef} ticketData={ticketData} />
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default DownloadETicket;

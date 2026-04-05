import { useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useReactToPrint } from 'react-to-print';
import { exportPdfAndSaveAsync } from '../../../../../../utilities/exportPdfUtils';
import DynamicInvoiceByType from '../../../../Common/ReportTemplates/DynamicInvoiceByType';

const DownloadInvoice = ({
  open = false,
  handleClose = console.log,
  bookingInvoiceId = null,
  ticketBookingId = null,
  invoiceTypeId = null
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const printRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => printRef?.current
  });

  const handleDownloadPdf = async () => {
    setIsDownloading(true);

    await exportPdfAndSaveAsync(printRef, `Invoice-FT${bookingInvoiceId}`);

    setIsDownloading(false);
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="download-invoice-preview-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title
          id="download-invoice-preview-modal"
          className="d-flex gap-3">
          <button
            className="btn btn-success"
            disabled={isDownloading}
            onClick={handleDownloadPdf}>
            Download
          </button>
          <button className="btn btn-success" onClick={handlePrint}>
            Print
          </button>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="m-0 p-0">
        <div className="d-flex justify-content-center modal-eticket-container mb-5">
          <DynamicInvoiceByType
            ref={printRef}
            invoiceTypeId={invoiceTypeId}
            bookingInvoiceId={bookingInvoiceId}
            ticketBookingId={ticketBookingId}
          />
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default DownloadInvoice;

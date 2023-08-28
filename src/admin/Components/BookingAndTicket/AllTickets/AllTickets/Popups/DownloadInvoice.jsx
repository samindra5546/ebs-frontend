import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import { useReactToPrint } from "react-to-print";
import { exportPdfAndSaveAsync } from "../../../../../../utils/exportPdfUtils";
import ReissueInvoice from "../../../../../Pages/Reports/ReissueInvoice";
import CustomLoading from "../../../../SharedLayouts/CustomLoading";

const DownloadInvoice = ({
  open = false,
  handleClose = console.log,
  bookingInvoiceId = null,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const {
    data: { data: bookingInvoiceData = {} } = {},
    isLoading: bookingInvoiceLoading,
  } = useQuery(
    [`/api/AllTicket/GetReissueInvoiceInfoForReport/${bookingInvoiceId}`],
    {
      enabled: !!bookingInvoiceId,
    }
  );

  const printRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => printRef?.current,
  });

  const handleDownloadPdf = async () => {
    setIsDownloading(true);

    await exportPdfAndSaveAsync(
      printRef,
      `Invoice ID ${bookingInvoiceData?.invoiceCode}`
    );

    setIsDownloading(false);
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="download-invoice-preview-modal"
      centered
      size="xl"
    >
      <Modal.Header closeButton>
        <Modal.Title
          id="download-invoice-preview-modal"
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
        {bookingInvoiceLoading ? (
          <CustomLoading />
        ) : (
          <div className="d-flex justify-content-center modal-eticket-container mb-5">
            <ReissueInvoice ref={printRef} invoiceData={bookingInvoiceData} />
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default DownloadInvoice;

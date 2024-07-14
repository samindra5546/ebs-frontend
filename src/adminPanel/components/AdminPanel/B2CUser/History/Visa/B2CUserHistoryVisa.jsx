import { useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { FadeLoader } from 'react-spinners';
import { useReactToPrint } from 'react-to-print';
import { exportPdfAndSaveAsync } from '../../../../../../utilities/exportPdfUtils';
import VisaBookingDetailsInvoice from '../../../../../../visa/components/booking/invoice/VisaBookingDetailsInvoice';
import { useVisaQuery } from '../../../../../../visa/visa-api/visaQueryClient';

export const B2CUserHistoryVisa = ({ show, handleClose, bookingId }) => {
  // const { data: previewData, isLoading: previewLoading } = useVisaQuery(
  //   ['previewData'],
  //   `/visaBooking/preview/${bookingId}`,
  //   {
  //     enabled: !!bookingId
  //   },
  //   {}
  // );

  const invoiceRef = useRef();

  const [isDownloading, setIsDownloading] = useState(false);

  const { data, isLoading } = useVisaQuery(
    ['bookingData'],
    `/visaBooking/bookingInvoice/${bookingId}`,
    {
      enabled: !!bookingId
    }
  );

  const handlePrint = useReactToPrint({
    content: () => invoiceRef.current,
    bodyClass: 'mt-2'
  });

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    await exportPdfAndSaveAsync(invoiceRef, `Booking Details `);
    setIsDownloading(false);
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Visa Invoice</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {isLoading ? (
          <div className="container-fluid py-5 d-flex justify-content-center align-items-center ">
            <FadeLoader color="#9568ff" size={30} loading={true} />
          </div>
        ) : (
          <div>
            <div
              className="d-flex justify-content-end"
              style={{ marginRight: '2.5rem' }}>
              <div className="d-flex gap-3">
                <button
                  className="btn btn-primary"
                  disabled={isDownloading}
                  onClick={handleDownloadPdf}>
                  Download
                </button>
                <button className="btn btn-primary" onClick={handlePrint}>
                  Print
                </button>
              </div>
            </div>
            <VisaBookingDetailsInvoice ref={invoiceRef} data={data} />
          </div>
          // <InvoiceVisaHistory
          //   bookingId={bookingId}
          //   previewData={previewData}
          //   ticketHistoryLoading={previewLoading}
          // />
        )}
      </Modal.Body>
    </Modal>
  );
};

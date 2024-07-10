import { useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { FadeLoader } from 'react-spinners';
import { useReactToPrint } from 'react-to-print';
import BookingDetailsInvoiceCopy from '../../../../../../tour/components/BookingDetails/BookingDetailsComponents/BookingDetailsInvoiceCopy';
import { useTourQuery } from '../../../../../../tour/tour-api/tourQueryClient';
import { exportPdfAndSaveAsync } from '../../../../../../utilities/exportPdfUtils';
export const B2CUserHistoryTour = ({
  show,
  handleClose,
  bookingId,
  currentTabId
}) => {
  // const { data: previewData, isLoading: previewLoading } = useTourQuery(
  //   ['previewData'],
  //   `/tourBookings/preview/${bookingId}`,
  //   {
  //     enabled: !!bookingId
  //   },
  //   {}
  // );

  const invoiceRef = useRef();

  const [isDownloading, setIsDownloading] = useState(false);

  const { data, isLoading } = useTourQuery(
    ['bookingData'],
    `/tourReports/bookingInvoice/${bookingId}`,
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
        <Modal.Title>
          {currentTabId === '4' ? 'Tour' : 'Hajj/Umrah'} Invoice
        </Modal.Title>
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
            <BookingDetailsInvoiceCopy ref={invoiceRef} data={data} />
          </div>

          // <InvoiceTourHistory
          //   bookingId={bookingId}
          //   previewData={data}
          //   ticketHistoryLoading={isLoading}
          // />
        )}
      </Modal.Body>
    </Modal>
  );
};

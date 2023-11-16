import {
  exportPdfAndSaveAsync,
  exportPdfFile
} from '$utilities/exportPdfUtils';
import React, { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useReactToPrint } from 'react-to-print';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import BookingDetailsInvoiceCopy from './BookingDetailsComponents/BookingDetailsInvoiceCopy';
import MailConfiguration from './MailConfiguration';

const BookingInvoiceModal = ({
  bookingId: bookingPackageID,
  show,
  setShow
}) => {
  const invoiceRef = useRef();

  const { data: bookingData } = useTourQuery(
    ['bookingData', bookingPackageID],
    `/tourReports/bookingInvoice/${bookingPackageID}`
  );

  const { data: mailData, refetch } = useTourQuery(
    ['mailData', bookingPackageID],
    `/email/getEmailData?id=${bookingPackageID}&area=TOUR_BOOKING`
  );

  const [isDownloading, setIsDownloading] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState('invoicePreview');
  const [invoice, setInvoice] = useState({});

  const handlePrint = useReactToPrint({
    content: () => invoiceRef.current,
    bodyClass: 'mt-2'
  });
  const handleClose = () => setShow(false);

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    await exportPdfAndSaveAsync(invoiceRef, `Booking Details `);

    setIsDownloading(false);
  };

  const convertToFile = async (invoiceRef) => {
    const file = await exportPdfFile(invoiceRef);
    setInvoice(file);
  };
  useEffect(() => {
    if (invoiceRef?.current) {
      convertToFile(invoiceRef);
    }
  }, [invoiceRef.current]);

  const handleButtonClick = (component) => {
    setSelectedComponent(component);
  };

  return (
    <div>
      <Modal show={show} onHide={handleClose} centered size="xl">
        <Modal.Header closeButton className="border-0"></Modal.Header>
        <Modal.Body>
          {/* Modal body Section  */}
          <div>
            <div className="pageButtonSection py-0 my-0">
              <button
                className={`buttonStyle ${
                  selectedComponent === 'invoicePreview'
                    ? ' active'
                    : 'pageButton'
                }`}
                onClick={() => handleButtonClick('invoicePreview')}>
                <i className="material-icons">confirmation_number</i>
                <span className="ms-1">Invoice Preview</span>
              </button>
              <button
                className={`buttonStyle ${
                  selectedComponent === 'emailConfig' ? ' active' : 'pageButton'
                }`}
                onClick={() => {
                  handleButtonClick('emailConfig');
                }}>
                <i className="material-icons">mail</i>
                <span className="ms-1">Email Configuration</span>
              </button>
            </div>
            <hr className="horizonLine" />

            {/* Button Section  */}
            <div className="d-flex justify-content-end px-4 my-4">
              {selectedComponent === 'invoicePreview' && (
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
              )}
            </div>

            <div>
              {selectedComponent === 'emailConfig' && (
                <MailConfiguration mailData={mailData} invoice={invoice} />
              )}
              {selectedComponent === 'invoicePreview' && !!bookingData && (
                <BookingDetailsInvoiceCopy
                  ref={invoiceRef}
                  data={bookingData}
                />
              )}
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default BookingInvoiceModal;

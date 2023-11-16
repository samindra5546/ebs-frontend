import React, { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useReactToPrint } from 'react-to-print';
import { useTourQuery } from '$tour/tour-api/tourQueryClient';
import MailConfiguration from '../BookingDetails/MailConfiguration';
import {
  exportPdfAndSaveAsync,
  exportPdfFile
} from '$utilities/exportPdfUtils';
import BookingDetailsInvoiceCopy from '../BookingDetails/BookingDetailsComponents/BookingDetailsInvoiceCopy';

export const BookingPaymentInvoiceContainer = ({
  bookingInfo,
  setShowModal
}) => {
  const { data: bookingData } = useTourQuery(
    ['booking-payment-data'],
    `/tourReports/bookingInvoice/${bookingInfo?.id}`
  );

  const { data: mailData } = useTourQuery(
    ['booking-payment-mail-data', bookingInfo?.businessId],
    `/claimGeneration/emailData?bookingNumber=${bookingInfo?.businessId}`
  );

  const [isDownloading, setIsDownloading] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState('invoicePreview');
  const [bookingPaymentPreview, setBookingPaymentPreview] = useState(true);
  const handleClose = () => {
    setBookingPaymentPreview(false);
    setTimeout(() => {
      setShowModal && setShowModal(false);
    }, 300);
  };

  const invoiceRef = useRef();
  const [invoice, setInvoice] = useState({});
  const convertToFile = async (invoiceRef) => {
    const file = await exportPdfFile(invoiceRef);
    setInvoice(file);
  };
  useEffect(() => {
    if (invoiceRef?.current) {
      convertToFile(invoiceRef);
    }
  }, [invoiceRef.current]);

  const handlePrint = useReactToPrint({
    content: () => invoiceRef.current,
    bodyClass: 'mt-2'
  });

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    await exportPdfAndSaveAsync(invoiceRef, `Booking Details `);
    setIsDownloading(false);
  };

  const handleButtonClick = (component) => {
    setSelectedComponent(component);
  };

  return (
    <div>
      <Modal
        show={bookingPaymentPreview}
        onHide={handleClose}
        centered
        size="xl">
        <Modal.Header closeButton className="border-0"></Modal.Header>
        <Modal.Body>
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
                onClick={() => handleButtonClick('emailConfig')}>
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

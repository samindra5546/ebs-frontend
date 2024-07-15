import React, { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useReactToPrint } from 'react-to-print';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import MailConfiguration from '../../../shared/components/MailConfiguration';
import {
  exportPdfAndSaveAsync,
  exportPdfFile
} from '../../../utilities/exportPdfUtils';
import VisaBookingDetailsInvoice from '../booking/invoice/VisaBookingDetailsInvoice';

const VisaBookingInvoiceModal = ({
  rowId = null,
  notificationArea = 'TOUR_BOOKING',
  bookingId: bookingPackageID,
  show,
  setShow
}) => {
  const invoiceRef = useRef();

  const { data: bookingData } = useGetQuery(
    ['bookingData', bookingPackageID],
    `/visaBooking/bookingInvoice/${bookingPackageID}`,
    { enabled: !!bookingPackageID }
  );

  const { data: mailData } = useGetQuery(
    ['mailData', bookingPackageID, rowId],
    `/email/getEmailData?id=${bookingPackageID}&area=${notificationArea}`,
    {
      enabled: !!bookingPackageID
    },
    {
      claimId: rowId
    }
  );

  const [isDownloading, setIsDownloading] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState('emailConfig');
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
    convertToFile(invoiceRef);
  }, [invoiceRef.current, bookingData]);

  const handleButtonClick = (component) => {
    setSelectedComponent(component);
  };

  const { mutate: sendMailMutate } = usePostMutation(`/email/sendmail`, {
    onSuccess: () => {
      handleClose();
    }
  });

  return (
    <div>
      <Modal show={show} onHide={handleClose} centered size="xl">
        <Modal.Header closeButton>
          <div className="pageButtonSection py-0 my-0">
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
          </div>
        </Modal.Header>
        <Modal.Body
          style={{ maxHeight: 'calc(100vh - 100px)', overflowY: 'auto' }}>
          {/* Modal body Section  */}
          <div>
            {/* Button Section  */}
            <div
              className="d-flex justify-content-end"
              style={{ marginRight: '2.5rem' }}>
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
                <>
                  <MailConfiguration
                    mailData={mailData}
                    invoice={invoice}
                    onSubmit={sendMailMutate}
                  />
                  {!!bookingData && (
                    <div style={{ display: 'none' }}>
                      <VisaBookingDetailsInvoice
                        ref={invoiceRef}
                        data={bookingData}
                      />
                    </div>
                  )}
                </>
              )}
              {selectedComponent === 'invoicePreview' && !!bookingData && (
                <VisaBookingDetailsInvoice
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

export default VisaBookingInvoiceModal;


import { useMutation } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import React, { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useReactToPrint } from 'react-to-print';
import EmailConfigurations from '../../../admin/Components/BookingAndTicket/AllTickets/AllTickets/Popups/EmailConfigurations';
import globalAxiosInstance from '../../../helper/axiosInterceptor';
import {
  exportPdfAndSaveAsync,
  exportPdfToBase64Async
} from '../../../utils/exportPdfUtils';
import mutationToaster from '../../../utils/mutationToaster';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import BookingDetailsInvoiceCopy from './BookingDetailsComponents/BookingDetailsInvoiceCopy';
import MailConfiguration from './MailConfiguration';

const BookingDetailsInvoiceConatiner = ({ bookingId, email }) => {
  //   const bookingPackageID = 10028;
  const bookingPackageID = bookingId;

  const myRef = useRef();

  const { data: bookingData } = useTourQuery(
    ['bookingData'],
    `/tourReports/bookingInvoice/${bookingPackageID}`
  );

  const { data: mailData, refetch } = useTourQuery(
    ['mailData', bookingPackageID],
    `/email/getEmailData?id=${bookingPackageID}&area=TOUR_BOOKING`
  );

  useEffect(() => {
    refetch();
  }, []);

  const [bookingDetailsPreview, setBookingDetailsPreview] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isMailSending, setIsMailSending] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState('emailConfig');

  const handlePrint = useReactToPrint({
    content: () => myRef.current,
    bodyClass: 'mt-2'
  });
  const handleClose = () => setBookingDetailsPreview(false);
  const handleShow = () => setBookingDetailsPreview(true);

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    await exportPdfAndSaveAsync(myRef, `Booking Details `);

    setIsDownloading(false);
  };

  const handleButtonClick = (component) => {
    setSelectedComponent(component);
  };

  return (
    <div>
      {/* <button onClick={handleShow}>Booking Details Preview</button> */}
      <Modal
        show={bookingDetailsPreview}
        onHide={handleClose}
        centered
        size="xl">
        <Modal.Header closeButton className="border-0">
          {/* <Modal.Title
                        id="download-booking-details-modal"
                        className="d-flex gap-3"
                    >
                    </Modal.Title> */}
        </Modal.Header>
        <Modal.Body>
          {/* Modal body Section  */}
          <div>
            <div className="pageButtonSection py-0 my-0">
              <button
                className={`buttonStyle ${
                  selectedComponent === 'emailConfig' ? ' active' : 'pageButton'
                }`}
                onClick={() => handleButtonClick('emailConfig')}>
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
                <MailConfiguration mailData={mailData} />
              )}
              {selectedComponent === 'invoicePreview' && (
                // <div className='shadow shadow-lg'>
                <BookingDetailsInvoiceCopy ref={myRef} data={bookingData} />
                // </div>
              )}
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default BookingDetailsInvoiceConatiner;

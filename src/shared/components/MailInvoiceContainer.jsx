import { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useReactToPrint } from 'react-to-print';
import TourInvoice from '../../tour/components/BookingDetails/BookingDetailsComponents/BookingDetailsInvoiceCopy';
import {
  exportPdfAndSaveAsync,
  exportPdfFile
} from '../../utilities/exportPdfUtils';
import VisaInvoice from '../../visa/components/booking/invoice/VisaBookingDetailsInvoice';
import { useGetQuery, usePostMutation } from '../api/Mutations';
import MailConfiguration from './MailConfiguration';

const MailInvoiceContainer = ({
  claimId = null,
  notificationArea,
  bookingId: bookingPackageID,
  show,
  setShow,
  module = 'tour'
}) => {
  const invoiceRef = useRef();

  const { data: tourBookingData, isLoading: tourLoading } = useGetQuery(
    ['bookingData', bookingPackageID],
    `/tourReports/bookingInvoice/${bookingPackageID}`,
    { enabled: !!bookingPackageID && module === 'tour' }
  );
  const { data: visaBookingData, isLoading: visaLoading } = useGetQuery(
    ['bookingData', bookingPackageID],
    `/visaBooking/bookingInvoice/${bookingPackageID}`,
    { enabled: !!bookingPackageID && module === 'visa' }
  );

  const { data: mailData, isLoading: emailLoading } = useGetQuery(
    ['mailData', bookingPackageID, claimId],
    '/email/getEmailData',
    { enabled: !!bookingPackageID },
    { id: bookingPackageID, area: notificationArea, claimId: claimId }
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
  }, [invoiceRef.current, module]);

  const handleButtonClick = (component) => {
    setSelectedComponent(component);
  };

  const { mutate: sendMailMutate } = usePostMutation(`/email/sendmail`, {
    onSuccess: () => {
      handleClose();
    },
    isDisableToaster: false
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
              <div
                className={
                  selectedComponent === 'emailConfig' ? 'd-flex' : 'd-none'
                }>
                <MailConfiguration
                  mailData={mailData}
                  invoice={invoice}
                  onSubmit={sendMailMutate}
                />
              </div>

              {(!!tourBookingData || !!visaBookingData) && (
                <div
                  className={
                    selectedComponent === 'invoicePreview' ? 'd-flex' : 'd-none'
                  }>
                  {module === 'tour' ? (
                    <TourInvoice ref={invoiceRef} data={tourBookingData} />
                  ) : module === 'visa' ? (
                    <VisaInvoice ref={invoiceRef} data={visaBookingData} />
                  ) : (
                    <></>
                  )}
                </div>
              )}
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MailInvoiceContainer;

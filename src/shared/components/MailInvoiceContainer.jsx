import { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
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
  const [isInvoiceClicked, setIsInvoiceClicked] = useState(false);
  const [invoiceFile, setInvoiceFile] = useState(null);

  //Actions

  const handleClose = () => setShow(false);
  // Function to convert base64 to File object
  const base64ToFile = (base64Data, filename = 'invoice.pdf') => {
    try {
      // Remove data URL prefix if present
      const base64String = base64Data.includes(',')
        ? base64Data.split(',')[1]
        : base64Data;

      // Convert base64 to blob
      const byteCharacters = atob(base64String);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      // Convert blob to File object
      return new File([blob], filename, { type: 'application/pdf' });
    } catch (error) {
      return null;
    }
  };

  // Function to open base64 PDF in new tab
  const openPdfInNewTab = (base64Data) => {
    try {
      // Remove data URL prefix if present
      const base64String = base64Data.includes(',')
        ? base64Data.split(',')[1]
        : base64Data;

      // Convert base64 to blob
      const byteCharacters = atob(base64String);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      // Create object URL and open in new tab
      const url = URL.createObjectURL(blob);
      const newWindow = window.open(url, '_blank');

      // Clean up the URL after opening
      if (newWindow) {
        newWindow.onload = () => {
          URL.revokeObjectURL(url);
        };
      }
    } catch (error) {
      //Error
    }
  };

  // API calling 

  const { mutate: sendMailMutate } = usePostMutation(`/email/sendmail`, {
    onSuccess: () => {
      handleClose();
    },
    isDisableToaster: false
  });

  const { data: mailData, isLoading: emailLoading } = useGetQuery(
    ['mailData', bookingPackageID, claimId],
    '/email/getEmailData',
    { enabled: !!bookingPackageID },
    { id: bookingPackageID, area: notificationArea, claimId: claimId }
  );

  //
  const { data: previewInvoice, isLoading: previewLoading } = useGetQuery(
    ['previewData', bookingPackageID],
    `visaReport/preview/invoice/${bookingPackageID}`,
    { enabled: !!bookingPackageID },
  );

  //Effects
  // Convert previewEmail to File object when it's available
  useEffect(() => {
    if (previewInvoice && !previewLoading) {
      const file = base64ToFile(
        previewInvoice,
        `invoice_${new Date().getDate()}${Number(new Date().getMonth() + 1)}${new Date().getFullYear()}.pdf`
      );
      setInvoiceFile(file);
    }
  }, [previewInvoice, previewLoading]);

  // Effect to handle PDF preview when isInvoiceClicked becomes true
  useEffect(() => {
    if (isInvoiceClicked && previewInvoice && !previewLoading) {
      openPdfInNewTab(previewInvoice);
      // Reset the state after opening
      setIsInvoiceClicked(false);
    }
  }, [isInvoiceClicked, previewInvoice, previewLoading]);

  return (
    <div>
      <Modal show={show} onHide={handleClose} centered size="xl">
        <Modal.Header closeButton>
          <div className="pageButtonSection py-0 my-0">
            <button className={`buttonStyle active`} >
              <i className="material-icons">mail</i>
              <span className="ms-1">Email Configuration</span>
            </button>
          </div>
        </Modal.Header>
        <Modal.Body
          style={{ maxHeight: 'calc(100vh - 100px)', overflowY: 'auto' }}>
          <div className={'d-flex'}>
            <MailConfiguration
              mailData={mailData}
              invoice={invoiceFile} // Pass the converted File object
              onSubmit={sendMailMutate}
              setIsInvoiceClicked={setIsInvoiceClicked}
            />
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MailInvoiceContainer;
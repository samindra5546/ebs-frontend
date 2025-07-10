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
  const isTour = module === 'tour'
  //Actions
  const handleClose = () => setShow(false);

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
  const { data: invoiceBinaryData, isLoading: previewLoading } = useGetQuery(
    ['previewData', bookingPackageID],
    `${module}Report${isTour ? 's' : ''}/preview/invoice/${bookingPackageID}`,
    {
      enabled: !!bookingPackageID,
    },
    {},
    { responseType: 'blob' }
  );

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
              invoice={invoiceBinaryData}
              onSubmit={sendMailMutate}
              isPreviewLoading={previewLoading}
            />
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MailInvoiceContainer;
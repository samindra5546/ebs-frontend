import React from 'react';
import { Modal } from 'react-bootstrap';
import MailConfiguration from '../../../shared/components/MailConfiguration';
import { usePostMutation } from '../../../shared/api/Mutations';

const VisaInquiryCreateMailModal = ({ mailData, showModal, setShowModal }) => {
  const handleClose = () => setShowModal(false);
  const { mutate: sendMailMutate } = usePostMutation(`/email/sendmail`, {
    onSuccess: () => {
      handleClose();
    }
  });

  return (
    <div>
      <Modal
        show={showModal}
        onHide={handleClose}
        backdrop="static"
        centered
        size="xl">
        <Modal.Header closeButton>
          <h3 className="my-2">Send Email</h3>
        </Modal.Header>
        <Modal.Body
          style={{ maxHeight: 'calc(100vh - 100px)', overflowY: 'auto' }}>
          <div>
            <MailConfiguration
              showModal={showModal}
              setShowModal={setShowModal}
              onSubmit={sendMailMutate}
              mailData={mailData}
            />
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default VisaInquiryCreateMailModal;

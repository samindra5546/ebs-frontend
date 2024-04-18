import React from 'react';
import { Modal } from 'react-bootstrap';
import VisaInquiryCreateMailModal from '../visa-inquiry/VisaInquiryCreateMailModal';

const TravellerStatusMailModal = ({
	mailData,
	showModal,
	setShowModal
}) => {
	const handleClose = () => {
		setShowModal(false);
	}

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
            <VisaInquiryCreateMailModal
              mailData={mailData}
              setShowModal={setShowModal}
              showModal={showModal}
            />
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default TravellerStatusMailModal;


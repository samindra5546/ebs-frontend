import { Modal } from 'react-bootstrap';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const AttachmentModal = ({ modalShow, onHide, fileUrl }) => {
  return (
    <Modal
      show={modalShow}
      onHide={onHide}
      size="lg"
      aria-labelledby="contained-modal-title-vcenter"
      centered>
      <Modal.Header closeButton>
        <Modal.Title id="contained-modal-title-vcenter">Attachment</Modal.Title>
      </Modal.Header>
      <Modal.Body className="text-center" style={{ minHeight: '600px' }}>
        {fileUrl ? <img src={fileUrl} alt="" width={700} /> : <CustomLoading />}
      </Modal.Body>
    </Modal>
  );
};

export default AttachmentModal;


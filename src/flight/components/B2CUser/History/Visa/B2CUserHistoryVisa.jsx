import { Modal } from 'react-bootstrap';
import { FadeLoader } from 'react-spinners';
import InvoiceVisaHistory from './InvoiceVisaHistory';
import { useVisaQuery } from '../../../../../visa/visa-api/visaQueryClient';

export const B2CUserHistoryVisa = ({ show, handleClose, bookingId }) => {
  const { data: previewData, isLoading: previewLoading } = useVisaQuery(
    ['previewData'],
    `/visaBooking/preview/${bookingId}`,
    {
      enabled: !!bookingId
    },
    {}
  );

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Visa Info</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {previewLoading ? (
          <div className="container-fluid py-5 d-flex justify-content-center align-items-center ">
            <FadeLoader color="#9568ff" size={30} loading={true} />
          </div>
        ) : (
          <InvoiceVisaHistory
            bookingId={bookingId}
            previewData={previewData}
            ticketHistoryLoading={previewLoading}
          />
        )}
      </Modal.Body>
    </Modal>
  );
};

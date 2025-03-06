import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Modal } from 'react-bootstrap';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import { prettyDateTime } from '../../../utilities/dateFormatter';

const CRMSupportHistoryTimeline = ({
  supportId,
  open = false,
  handleClose
}) => {
  const {
    data: { data: supportHistory = [] } = {},
    isLoading: suppportHistoryLoading
  } = useQuery([`/api/Support/GetSupportHistory/${supportId}`], {
    enabled: !!supportId,
    onError: ({ response }) => {
      if (response.data.message) {
        notifyError(response.data.message);
      }
    }
  });

  const renderTimeline = () => {
    if (suppportHistoryLoading) {
      return <CustomLoading fullscreen={false} />;
    }

    if (supportHistory?.length <= 0) {
      return (
        <div className="alert alert-warning mt-5 text-center" role="alert">
          No Data Found!
        </div>
      );
    }

    return (
      <ul className="timeline">
        {supportHistory?.map((h) => (
          <li key={h.id + h.bookingId}>
            <p className="log-date">
              <strong>{prettyDateTime(h.createdDate, true)}</strong>
            </p>
            <p className="log-message">{h?.message}</p>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      size="xl"
      backdrop="static"
      aria-labelledby="contained-modal-title-vcenter"
      centered>
      <Modal.Header closeButton>
        <Modal.Title id="contained-modal-title-vcenter">
          CRM Support History
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="flight-log-timeline">
        {renderTimeline()}
      </Modal.Body>
    </Modal>
  );
};

export default CRMSupportHistoryTimeline;

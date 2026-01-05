import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Modal } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';
import { notifyError } from '../../../../SharedLayouts/Toaster';

const FlightLogHistoryTimeline = ({
  open = false,
  handleClose = console.log
}) => {
  const { bookingId = '' } = useParams();

  const {
    data: { data: flightLogs = [] } = {},
    isLoading: isFlightLogsLoading
  } = useQuery([`/api/Booking/GetBookingFlightLogs/${bookingId}`], {
    onError: ({ response }) => {
      if (response.data.message) {
        notifyError(response.data.message);
      }
    }
  });
  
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
          Flight Logs
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="flight-log-timeline">
        {isFlightLogsLoading ? (
          <CustomLoading fullscreen={false} />
        ) : (
          <ul className="timeline">
            {flightLogs?.map((log) => (
              <li key={log.id + log.bookingId}>
                <p className="log-date">
                  <strong>{prettyDateTime(log.logDate, true)}</strong>
                </p>
                <p className="log-message">{log?.message}</p>
              </li>
            ))}
          </ul>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default FlightLogHistoryTimeline;

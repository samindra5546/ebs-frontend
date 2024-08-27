import React from 'react';
import { Modal } from 'react-bootstrap';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';

const FlightLogHistoryTimeline = ({
  modalShow = false,
  setModalShow = () => {},
  flightLogs = []
}) => {
  return (
    <Modal
      show={modalShow}
      onHide={() => {
        setModalShow(false);
      }}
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
        <div>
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
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default FlightLogHistoryTimeline;

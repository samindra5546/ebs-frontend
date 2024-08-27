import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import FlightLogHistoryTimeline from './Popups/FlightLogHistoryTimeline';

const FlightLogHistory = () => {
  const [modalShow, setModalShow] = useState(false);
  const { bookingId = '' } = useParams();

  const { data: { data: flightLogs = [] } = {} } = useQuery([
    `/api/Booking/GetBookingFlightLogs/${bookingId}`
  ]);

  return (
    !!flightLogs?.length && (
      <div className="custom-button">
        <button className="btn" onClick={() => setModalShow(true)}>
          Flight Logs
        </button>

        {!!modalShow && (
          <FlightLogHistoryTimeline
            modalShow={modalShow}
            setModalShow={setModalShow}
            flightLogs={flightLogs}
          />
        )}
      </div>
    )
  );
};

export default FlightLogHistory;

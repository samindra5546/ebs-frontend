import React, { useState } from 'react';
import FlightLogHistoryTimeline from './Popups/FlightLogHistoryTimeline';

const FlightLogHistory = () => {
  const [modalShow, setModalShow] = useState(false);

  return (
    <div className="custom-button">
      <button className="btn" onClick={() => setModalShow(true)}>
        Flight Logs
      </button>

      {!!modalShow && (
        <FlightLogHistoryTimeline
          modalShow={modalShow}
          setModalShow={setModalShow}
        />
      )}
    </div>
  );
};

export default FlightLogHistory;

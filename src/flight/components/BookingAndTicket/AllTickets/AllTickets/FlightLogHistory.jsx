import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import FlightLogHistoryTimeline from './Popups/FlightLogHistoryTimeline';

const FlightLogHistory = () => {
  const [modalShow, setModalShow] = useState(false);
  const { parentMenu = '' } = useParams();

  const actionEnabled = ['all-tickets'].includes(parentMenu);

  return (
    !!actionEnabled && (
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
    )
  );
};

export default FlightLogHistory;

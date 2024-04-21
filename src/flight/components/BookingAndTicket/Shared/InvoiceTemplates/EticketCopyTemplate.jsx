import React, { forwardRef, useMemo } from 'react';
import Barcode from 'react-barcode';
import FirstTripLogo from '../../../../../images/ticket/FirstTrip_Ticket_Logo.png';
import { prettyDateTime } from '../../../../../utilities/dateFormatter';

const EticketCopyTemplate = ({ ticketData = {} }, ref) => {
  console.log(ticketData);

  return useMemo(
    () => (
      <div className="ticket-invoice-template-container" ref={ref}>
        <div className="row">
          <div className="col-6 d-flex flex-column justify-content-between align-items-start">
            <div className="brand-logo-container">
              <img className="w-100" src={FirstTripLogo} alt="brand-logo" />
            </div>
            <table className="mt-3">
              <tbody>
                <tr>
                  <td className="fw-bold">Booking ID</td>
                  <td className="ps-3">{ticketData?.bookingId || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Document ID</td>
                  <td className="ps-3">{ticketData?.docId || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Date</td>
                  <td className="ps-3">
                    {prettyDateTime(new Date().toISOString(), true)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="col-6 d-flex flex-column justify-content-between align-items-end">
            <p>www.firsttrip.com</p>
            <div className="airline-pnr-container d-flex align-items-end">
              <p className="fw-bold fs-4">PNR</p>
              <Barcode
                value={ticketData?.airlinePNR ?? 'N/A'}
                height={40}
                width={1.1}
                marginRight={0}
                fontOptions="bold"
              />
            </div>
            <p className="fs-2 fw-bold text-accent">Flights</p>
          </div>
        </div>
      </div>
    ),
    [ticketData]
  );
};

export default forwardRef(EticketCopyTemplate);

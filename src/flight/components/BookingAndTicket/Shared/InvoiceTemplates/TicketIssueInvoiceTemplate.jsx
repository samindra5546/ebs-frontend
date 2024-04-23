import React, { forwardRef, useMemo } from 'react';
import Barcode from 'react-barcode';
import FirstTripLogo from '../../../../../images/ticket/FirstTrip_Ticket_Logo.png';
import { prettyDateTime } from '../../../../../utilities/dateFormatter';
import BaggageAllowence from './Common/BaggageAllowence';
import ContactUser from './Common/ContactUser';
import DocumentDetails from './Common/DocumentDetails';
import FlightItinenary from './Common/FlightItinenary';
import NoticeForTravellers from './Common/NoticeForTravellers';
import PassengerInfo from './Common/PassengerInfo';
import SectionHeader from './Common/SectionHeader';

const TicketIssueInvoiceTemplate = ({ invoiceData = {} }, ref) => {
  console.log(invoiceData);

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
                  <td className="ps-3">{invoiceData?.bookingId || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Document ID</td>
                  <td className="ps-3">{invoiceData?.docId || 'N/A'}</td>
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
              <h6 className="fw-bold">PNR</h6>
              <Barcode
                value={invoiceData?.airlinePNR ?? 'N/A'}
                height={35}
                width={1}
                marginRight={-1}
                fontOptions="bold"
              />
            </div>
            <h3 className="fw-bold text-accent">Flights</h3>
          </div>
        </div>

        {/* Passenger Info */}
        <SectionHeader headerText="Passenger Info" />
        <PassengerInfo
          passengerList={invoiceData?.eTicketPassengerInfoReport}
        />

        {/* B2C User contact */}
        <SectionHeader headerText="Contact" />
        <ContactUser />

        {/* Flight Itinenary */}
        <SectionHeader headerText="Itinenary" />
        <FlightItinenary flightList={invoiceData?.eTicketFlightDetailsReport} />

        {/* Baggage Allowence */}
        <BaggageAllowence
          flightList={invoiceData?.eTicketFlightDetailsReport}
        />

        {/* Document Details */}
        <SectionHeader headerText="Document Details" />
        <DocumentDetails flightList={invoiceData?.eTicketFlightDetailsReport} />

        {/* Notice For Travellers */}
        <NoticeForTravellers />
      </div>
    ),
    [invoiceData]
  );
};

export default forwardRef(TicketIssueInvoiceTemplate);

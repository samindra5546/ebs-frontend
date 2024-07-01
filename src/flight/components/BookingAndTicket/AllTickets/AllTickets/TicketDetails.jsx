import { Fragment } from 'react';
import FareDetails from '../../Shared/FareDetails';
import FlightDetails from '../../Shared/FlightDetails';
import PassengerDetails from '../../Shared/PassengerDetails';
import TicketActions from '../../Shared/TicketActions';
import TicketDetailsHeader from '../../Shared/TicketDetailsHeader';
import InvoiceRegistryTable from './InvoiceRegistryTable';
import TicketBookingInfo from './TicketBookingInfo';
import TicketStatus from './TicketStatus';

const TicketDetails = ({ ticket = {}, currentTicket = false }) => {
  return (
    <div className="w-75 p-2 mx-auto bg-white">
      <TicketDetailsHeader text="Ticket Booking Info" />
      <TicketBookingInfo bookingInfo={ticket} />

      <TicketDetailsHeader text="Ticket Status" />
      <TicketStatus bookingInfo={ticket} />

      <TicketDetailsHeader text="Passenger Details" />
      <PassengerDetails passengers={ticket?.eTicketHistoryPassengerInfo} />

      <TicketDetailsHeader text="Flight Details" />

      <FlightDetails flights={ticket?.eTicketHistoryFlightDetails} />

      {!!currentTicket && (
        <TicketActions
          ticketData={ticket}
          bookingFinalStatus={ticket?.bookingFinalStatus}
          bookingId={ticket?.bookingId}
        />
      )}

      {ticket?.bookingRemarks && (
        <p className="text-danger">N.B: &nbsp;{ticket?.bookingRemarks}</p>
      )}

      <TicketDetailsHeader text="Fare Details" />

      <FareDetails ticket={ticket} />

      <br />

      {!currentTicket && (
        <Fragment>
          <TicketDetailsHeader text="Invoice Details" />

          <div className="previous-invoice-registry-table-container">
            <InvoiceRegistryTable
              allInvoices={ticket?.eTicketHistoryInvoiceRegistries}
              bookingId={ticket?.bookingId}
            />
          </div>
        </Fragment>
      )}
    </div>
  );
};

export default TicketDetails;

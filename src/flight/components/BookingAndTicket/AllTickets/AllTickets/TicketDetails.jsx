import { Fragment } from 'react';
import FareDetails from '../../Shared/FareDetails';
import FlightDetails from '../../Shared/FlightDetails';
import PassengerDetails from '../../Shared/PassengerDetails';
import TicketActions from '../../Shared/TicketActions';
import TicketDetailsHeader from '../../Shared/TicketDetailsHeader';
import InvoiceRegistryTable from './InvoiceRegistryTable';
import TicketBookingInfo from './TicketBookingInfo';
import TicketRemarks from './TicketRemarks';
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

      <TicketDetailsHeader text="Fare Details" />

      <FareDetails ticket={ticket} />

      <TicketRemarks type="booking" content={ticket?.bookingRemarks} />
      <TicketRemarks type="escalated" content={ticket?.escalatedRemarks} />
      <TicketRemarks type="payment" content={ticket?.paymentRemarks} />
      <TicketRemarks type="reissue" content={ticket?.reissueRemarks} />
      <TicketRemarks type="refund" content={ticket?.refundRemarks} />
      <TicketRemarks type="ticket" content={ticket?.ticketRemarks} />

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

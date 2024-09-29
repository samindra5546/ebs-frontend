import AddonDetails from '../../../../../../flight/components/BookingAndTicket/Shared/AddonDetails';
import FlightSegmentDetails from '../../../../../../flight/components/BookingAndTicket/Shared/FlightSegmentDetails';
import FareDetails from './FareDetails';
import InvoiceRegistryTable from './InvoiceRegistryTable';
import PassengerDetails from './PassengerDetails';
import TicketBookingInfo from './TicketBookingInfo';
import TicketDetailsHeader from './TicketDetailsHeader';

const TicketDetails = ({ ticket = {} }) => {
  return (
    <div className="p-2 bg-white">
      <TicketDetailsHeader text="Ticket Booking Info" />
      <TicketBookingInfo bookingInfo={ticket} />
      <TicketDetailsHeader text="Passenger Details" />
      <PassengerDetails passengers={ticket?.eTicketHistoryPassengerInfo} />
      <TicketDetailsHeader text="Flight Details" />

      <FlightSegmentDetails flights={ticket?.eTicketHistoryFlightDetails} />

      {ticket?.escalatedRemarks && (
        <p className="   text-danger">N.B: &nbsp;{ticket?.escalatedRemarks}</p>
      )}

      {ticket?.eTicketHistoryBookingAddons?.length > 0 && (
        <>
          <TicketDetailsHeader text="Addon Details" />
          <AddonDetails addonsData={ticket?.eTicketHistoryBookingAddons} />
        </>
      )}

      <TicketDetailsHeader text="Fare Details" />
      <FareDetails ticket={ticket} />
      <br />
      <div>
        <TicketDetailsHeader text="Invoice Details" />

        <div className="previous-invoice-registry-table-container">
          <InvoiceRegistryTable
            allInvoices={ticket?.eTicketHistoryInvoiceRegistries}
            bookingId={ticket?.bookingId}
          />
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;


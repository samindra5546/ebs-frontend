import React from "react";
import PassengerDetails from "../../Shared/PassengerDetails";
import TicketDetailsHeader from "../../Shared/TicketDetailsHeader";
import FlightDetails from "../../Shared/FlightDetails";
import FareDetails from "../../Shared/FareDetails";

const TicketDetails = () => {
  return (
    <div className="w-75 p-2 mx-auto bg-white">
      <TicketDetailsHeader text="Passenger Details" />
      <PassengerDetails />
      <TicketDetailsHeader text="Flight Details" />
      <FlightDetails />
      <TicketDetailsHeader text="Fare Details" />
      <FareDetails />
    </div>
  );
};

export default TicketDetails;

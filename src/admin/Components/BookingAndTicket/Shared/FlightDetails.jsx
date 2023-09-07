import moment from "moment";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import TicketActionModal from "./TicketActions/TicketActionModal";

const FlightDetails = ({ bookingId, flights = [], currentTicket = false }) => {
  const [actionType, setActionType] = useState("");

  const [searchParams] = useSearchParams();
  const listReference = searchParams.get("ref") || "";

  const actionButtons = [
    {
      title: "REISSUED",
      action: () => setActionType("REISSUED"),
      enabled: [
        "refund-requests",
        "auto-issued-tickets",
        "cancelled-tickets",
      ].includes(listReference),
    },
    {
      title: "ISSUED",
      action: () => setActionType("ISSUED"),
      enabled: ["failed-auto-tickets", "reissue-requests"].includes(
        listReference,
      ),
    },
    {
      title: "REFUNDED",
      action: () => setActionType("REFUNDED"),
      enabled: [
        "failed-auto-tickets",
        "refund-requests",
        "reissue-requests",
        "auto-issued-tickets",
        "cancelled-tickets",
      ].includes(listReference),
    },
    {
      title: "REFUNDED",
      action: () => setActionType("REFUNDEDMANUAL"),
      enabled: ["pending-manual-refund"].includes(listReference),
    },
    {
      title: "CANCELLED",
      action: () => setActionType("CANCELLED"),
      enabled: [
        "refund-requests",
        "auto-issued-tickets",
        "cancelled-tickets",
      ].includes(listReference),
    },
  ];

  return (
    <div>
      <div className=" table-responsive">
        <table className="table table-borderless table-information">
          <tbody className="">
            <tr className="title">
              {!!currentTicket && <th></th>}
              <th>Departure</th>
              <th>Arrival</th>
              <th>Flight Number</th>
              <th>Duration</th>
              <th>Baggage</th>
            </tr>
            {flights?.map((flight, idx) => {
              return (
                <tr className="data" key={idx}>
                  {!!currentTicket && (
                    <td>
                      <input type="checkbox" name="" id="" />
                    </td>
                  )}
                  <td>
                    {flight?.originAirportCode} ({flight?.originCity},
                    {flight?.originCountry}) <br /> {flight?.originAirportName}{" "}
                    <br />
                    {moment(flight?.depatureDate).format("DD MMM YYYY hh:mm a")}
                  </td>
                  <td>
                    {flight?.destinationAirportCode} ({flight?.destinationCity},
                    {flight?.destinationCountry}) <br />{" "}
                    {flight?.destinationAirportName} <br />
                    {moment(flight?.arivalDate).format("DD MMM YYYY hh:mm a")}
                  </td>
                  <td>
                    {flight?.flightNumber} <br />
                    {flight?.cabinClassName} <br />
                    {flight?.airlineModel}
                  </td>
                  <td>
                    {moment.duration(flight?.travelTime).hours()} hours{" "}
                    {moment.duration(flight?.travelTime).minutes()} minutes
                  </td>
                  <td>
                    {!!flight?.adultBaggageAmount && (
                      <span>
                        <b>Adult: </b>
                        {`${flight?.adultBaggageAmount} ${flight?.adultBaggageUnit}`}
                      </span>
                    )}
                    {!!flight?.childBaggageAmount && (
                      <span>
                        <br />
                        <b>Child: </b>
                        {`${flight?.childBaggageAmount} ${flight?.childBaggageUnit}`}
                      </span>
                    )}
                    {!!flight?.infantBaggageAmount && (
                      <span>
                        <br />
                        <b>Infant: </b>
                        {`${flight?.infantBaggageAmount} ${flight?.infantBaggageUnit}`}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!!currentTicket && (
        <div className="d-flex justify-content-center gap-3 custom-button">
          {actionButtons
            ?.filter((btn) => !!btn.enabled)
            ?.map(({ title = "", action }, idx) => {
              return (
                <button className="btn" key={idx} onClick={action}>
                  MARK AS <b>{title}</b>
                </button>
              );
            })}
        </div>
      )}

      {!!actionType && (
        <TicketActionModal
          actionType={actionType}
          handleClose={() => setActionType("")}
          bookingId={bookingId}
        />
      )}
    </div>
  );
};

export default FlightDetails;

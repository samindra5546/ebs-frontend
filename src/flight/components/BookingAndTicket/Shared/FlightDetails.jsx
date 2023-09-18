import moment from "moment";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import useFlightUpdate from "../../../hooks/useFlightUpdate";
import TicketActionModal from "./TicketActions/TicketActionModal";

const FlightDetails = ({ bookingId, flights = [], currentTicket = false }) => {
  const [actionType, setActionType] = useState("");
  const { parentMenu = "" } = useParams();
  const navigate = useNavigate();

  const { mutate: ticketRefundMutation } = useFlightUpdate({
    endpoint: "/api/Booking/TicketStatusUpdateForRefund",
    onSuccess: () => {
      navigate(-1);
    },
  });

  const { mutate: ticketCancelMutation } = useFlightUpdate({
    endpoint: `/api/Booking/TicketStatusUpdateForCancel/${bookingId}`,
    onSuccess: () => {
      navigate(-1);
    },
  });

  const handleMarkRefunded = async () => {
    const { value, isConfirmed } = await Swal.fire({
      title: "Are you sure?",
      text: "You will not be able to revive this ticket!",
      input: "checkbox",
      inputValue: false,
      inputPlaceholder: "Mark this refund as VOID",
      showCancelButton: true,
      confirmButtonColor: "#9568FF",
      cancelButtonColor: "#d33",
      confirmButtonText: "Confirm",
    });

    if (isConfirmed) {
      ticketRefundMutation({
        bookingId,
        isVoid: !!value,
      });
    }
  };

  const handleMarkCancelled = async () => {
    const { isConfirmed } = await Swal.fire({
      title: "Are you sure?",
      text: "You can only refund or re-issue this ticket after this!",
      showCancelButton: true,
      confirmButtonColor: "#9568FF",
      cancelButtonColor: "#d33",
      confirmButtonText: "Confirm",
    });

    if (isConfirmed) {
      ticketCancelMutation();
    }
  };

  const actionButtons = [
    {
      title: "ISSUED",
      action: () => setActionType("ISSUED"),
      enabled: ["failed-auto-tickets"].includes(parentMenu),
    },
    {
      title: "REISSUED",
      action: () => setActionType("REISSUED"),
      enabled: ["refund-requests", "reissue-requests", "all-tickets"].includes(
        parentMenu,
      ),
    },
    {
      title: "REFUNDED",
      action: handleMarkRefunded,
      enabled: [
        "failed-auto-tickets",
        "refund-requests",
        "reissue-requests",
        "escalated-tickets",
        "reissue-requests",
        "all-tickets",
      ].includes(parentMenu),
    },
    {
      title: "REFUNDED",
      action: () => setActionType("REFUNDED_MANUAL"),
      enabled: ["pending-manual-refund"].includes(parentMenu),
    },
    {
      title: "CANCELLED",
      action: handleMarkCancelled,
      enabled: ["refund-requests", "reissue-requests", "all-tickets"].includes(
        parentMenu,
      ),
    },
  ];

  const activatedActionButtons = actionButtons?.filter((btn) => !!btn.enabled);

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
          {activatedActionButtons?.map(({ title = "", action }, idx) => {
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

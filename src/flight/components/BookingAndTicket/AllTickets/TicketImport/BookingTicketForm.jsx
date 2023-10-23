import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { prettyDateTime } from "../../../../../utilities/dateFormatter";
import useFlightCreate from "../../../../hooks/useFlightCreate";

const BookingTicketForm = ({ searchBody, ticketInfo }) => {
  const navigate = useNavigate();
  const { bookingId = "", parentMenu = "" } = useParams();
  const actionType = "";

  const { mutate: ticketIssueMutation, isLoading: ticketIssueMutationLoading } =
    useFlightCreate({
      endpoint: `/api/AllTicket/${
        actionType === "REISSUED"
          ? "TicketStatusUpdateForReIssue"
          : "TicketStatusUpdateForIssue"
      }`,
      onSuccess: () => {
        navigate(`/${parentMenu}`);
      },
    });

  const handleMarkReissued = async () => {
    const { isConfirmed } = await Swal.fire({
      title: "Are you sure?",
      text: "Current booking details will be replaced permanently!",
      showCancelButton: true,
      confirmButtonColor: "#9568FF",
      cancelButtonColor: "#d33",
      confirmButtonText: "Confirm",
    });

    if (isConfirmed) {
      ticketIssueMutation({ ...searchBody, bookingId });
    }
  };

  return (
    <div>
      <div className="ticket-invoice-container">
        <div className="row">
          <div className="col-md-2">
            <p className="text-accent fw-bold">Booking Details</p>
          </div>
          <div className="col-md-10">
            <table className="custom-ticket-table table table-sm table-borderless">
              <thead>
                <tr>
                  <th className="">
                    <b>Booking ID</b>
                  </th>
                  <th className="text-center">
                    <b>Supplier PNR</b>
                  </th>
                  <th className="text-center">
                    <b>Airline PNR</b>
                  </th>
                  <th className="text-center">
                    <b>Journey Type</b>
                  </th>
                  <th className="text-center">
                    <b>Ticket Status</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-bottom">
                  <td>{ticketInfo?.bookingCode}</td>
                  <td className="text-center">{ticketInfo?.supplierPNR}</td>
                  <td className="text-center">{ticketInfo?.airlinePNR}</td>
                  <td className="text-center">{ticketInfo?.tripType}</td>
                  <td className="text-center">{ticketInfo?.ticketStatus}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="custom-horizontal-line"></div>
      </div>

      <div className="ticket-invoice-container">
        <div className="row">
          <div className="col-md-2">
            <p className="text-accent fw-bold">Passenger Details</p>
          </div>
          <div className="col-md-10">
            <table className="custom-ticket-table table table-sm table-borderless">
              <thead>
                <tr>
                  <th className="">
                    <b>Name</b>
                  </th>
                  <th className="text-center">
                    <b>Type</b>
                  </th>
                  <th className="text-center">
                    <b>Contact Number</b>
                  </th>
                  <th className="text-center">
                    <b>Email</b>
                  </th>
                  <th className="text-center">
                    <b>E-Ticket Number</b>
                  </th>
                  <th className="text-center">
                    <b>Ticket Issue Date</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ticketInfo?.passengerDetails?.map((passenger) => (
                  <tr
                    className="border-bottom"
                    key={passenger?.bookingPassengerId}
                  >
                    <td>{passenger?.passengerName}</td>
                    <td className="text-center">{passenger?.passengerType}</td>
                    <td className="text-center">{passenger?.phone}</td>
                    <td className="text-center">{passenger?.email}</td>
                    <td className="text-center">
                      {passenger?.eTicketNumber || "N/A"}
                    </td>
                    <td className="text-center">
                      {prettyDateTime(passenger?.ticketIssueDate, true) ||
                        "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="custom-horizontal-line"></div>
      </div>

      <div className="ticket-invoice-container">
        <div className="row">
          <div className="col-md-2">
            <p className="text-accent fw-bold">Flight Details</p>
          </div>
          <div className="col-md-10">
            <table className="custom-ticket-table table table-borderless table-information table-fit">
              <tbody className="">
                <tr className="title">
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Flight Number</th>
                  <th>Duration</th>
                  <th>Baggage</th>
                </tr>
                {ticketInfo?.flightDetails?.map((flight, idx) => {
                  return (
                    <tr className="data" key={idx}>
                      <td>
                        {flight?.originAirportCode} ({flight?.originCity},
                        {flight?.originCountry}) <br />
                        {flight?.originAirportName} <br />
                        {prettyDateTime(flight?.depatureDate, true)}
                      </td>
                      <td>
                        {flight?.destinationAirportCode} (
                        {flight?.destinationCity},{flight?.destinationCountry}
                        ) <br />
                        {flight?.destinationAirportName} <br />
                        {prettyDateTime(flight?.arivalDate)}
                      </td>
                      <td>
                        {flight?.flightNumber} <br />
                        {flight?.cabinClassName} <br />
                        {flight?.airlineModel}
                      </td>
                      <td>{flight?.travelTime}</td>
                      <td>
                        {!!flight?.adultBaggageAmount && (
                          <span className="text-nowrap">
                            <b>Adult: </b>
                            {`${flight?.adultBaggageAmount} ${flight?.adultBaggageUnit}`}
                          </span>
                        )}
                        {!!flight?.childBaggageAmount && (
                          <span className="text-nowrap">
                            <br />
                            <b>Child: </b>
                            {`${flight?.childBaggageAmount} ${flight?.childBaggageUnit}`}
                          </span>
                        )}
                        {!!flight?.infantBaggageAmount && (
                          <span className="text-nowrap">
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
        </div>
      </div>

      <div className="d-flex gap-2 justify-content-center mt-4">
        <button
          type="button"
          className="btn btn-primary"
          disabled={ticketIssueMutationLoading}
          onClick={handleMarkReissued}
        >
          {ticketIssueMutationLoading
            ? "Saving.."
            : actionType === "REISSUED"
            ? "Mark Re-Issued"
            : "Mark Issued"}
        </button>
        <button
          type="button"
          className="btn btn-info"
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default BookingTicketForm;

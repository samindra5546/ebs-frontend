import moment from "moment";
import React, { forwardRef } from "react";

const TicketCopy = forwardRef(({ ticketData = {} }, ref) => {
  console.log(ticketData);

  return (
    <div className="p-4 ticket-invoice-container" ref={ref}>
      {/* header start*/}
      <div className="row">
        <div className="col-md-6">
          <div className="">
            <div>
              <img
                src="/src/images/logo/logo-full.svg"
                alt="brand-logo"
                width={150}
              />
            </div>
            <div className="mt-2">
              <img
                src="/src/images/report/e-ticket.png"
                alt="e-ticket"
                width={150}
              />
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="text-end row">
            <div className="col-12">
              <p className="fs-4 m-0">www.firsttrip.com</p>
            </div>
            <div className="col-7 d-flex align-items-end justify-content-end">
              <p className="m-0 me-4 fs-4">
                <b>Airline PNR </b>
              </p>
            </div>
            <div className="col-5">
              <img
                src="/src/images/report/tc_barcode.png"
                alt="e-ticket"
                width={180}
              />
            </div>
            <div className="col-7">
              <p className="m-0 me-4 fs-4">
                <b>Booking ID</b>
              </p>
            </div>
            <div className="col-5">
              <p className="m-0 fs-4">{ticketData?.bookingId}</p>
            </div>
          </div>
        </div>
      </div>
      {/* header end */}

      <div className="ticket-header-container">
        <p className="ticket-header-text">Passenger Info</p>
      </div>

      <div className="mt-3 ticker-card-container">
        <table className="table table-sm table-borderless">
          <thead>
            <tr>
              <th className="border-right-dashed top-semicircle-border">
                <b>Name</b>
              </th>
              <th className="text-center">
                <b>Type</b>
              </th>
              <th className="text-center">
                <b>Contact Number</b>
              </th>
              <th className="text-center">
                <b>E-ticket Number</b>
              </th>
              <th className="text-center">
                <b>Ticket Issue Date</b>
              </th>
            </tr>
          </thead>
          <tbody>
            {ticketData?.eTicketPassengerInfoReport?.map((passenger, idx) => {
              return (
                <tr key={idx}>
                  <td className="border-right-dashed bottom-semicircle-border">
                    {passenger?.name}
                  </td>
                  <td className="text-center">{passenger?.type}</td>
                  <td className="text-center">{passenger?.phone}</td>
                  <td className="text-center">{passenger?.eTicketNumber}</td>
                  <td className="text-center">
                    {moment(passenger?.ticketIssueDate).format("DD-MM-YY, ddd")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="ticket-header-container">
        <p className="ticket-header-text">Flight Details</p>
      </div>

      {ticketData?.eTicketFlightDetailsReport?.map((flight, idx) => {
        return (
          <div key={idx} className="mt-3 ticker-card-container">
            <table className="table table-sm table-borderless">
              <thead>
                <tr className="table-auxilary-header">
                  <td
                    colSpan={2}
                    className="border-right-dashed top-semicircle-border airplane-link-logo"
                  >
                    <h5 className="mb-0">{flight?.originCity}</h5>
                    <p className="mb-0">{flight?.originAirportName}</p>
                  </td>
                  <td></td>
                  <td colSpan={4}>
                    <h5 className="mb-0">{flight?.destinationCity}</h5>
                    <p className="mb-0">{flight?.destinationAirportName}</p>
                  </td>
                </tr>
                <tr>
                  <th>
                    <b>Date</b>
                  </th>
                  <th className="border-right-dashed">
                    <b>Time</b>
                  </th>
                  <th>
                    <b>&nbsp;&nbsp;&nbsp;Flight info</b>
                  </th>
                  <th>
                    <b>Flight Time</b>
                  </th>
                  <th>
                    <b>Flight Number</b>
                  </th>
                  <th>
                    <b>Baggage</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{moment(flight?.depatureDate).format("DD MMM YYYY")}</td>
                  <td className="border-right-dashed">
                    {moment(flight?.depatureDate).format("HH:mm")}
                  </td>
                  <td>
                    &nbsp;&nbsp;&nbsp;
                    <span className="text-accent">Departs:</span>{" "}
                    {flight?.originCity} ({flight?.originAirportCode})
                  </td>
                  <td>{moment.duration(flight?.travelTime).humanize()}</td>
                  <td>
                    <b>{flight?.flightNumber}</b>
                  </td>
                  <td rowSpan={2}>
                    {!!flight?.adultBaggageAmount && (
                      <span>
                        <b>Adult</b> <br />
                        Check in: {flight?.adultBaggageAmount}{" "}
                        {flight?.adultBaggageUnit}
                      </span>
                    )}
                    {!!flight?.childBaggageAmount && (
                      <span>
                        <br />
                        <b>Child</b> <br />
                        Check in: {flight?.childBaggageAmount}{" "}
                        {flight?.childBaggageUnit}
                      </span>
                    )}
                    {!!flight?.infantBaggageAmount && (
                      <span>
                        <br />
                        <b>Infant</b> <br />
                        Check in: {flight?.infantBaggageAmount}{" "}
                        {flight?.infantBaggageUnit}
                      </span>
                    )}
                  </td>
                </tr>

                <tr>
                  <td>{moment(flight?.arivalDate).format("DD MMM YYYY")}</td>
                  <td className="border-right-dashed bottom-semicircle-border">
                    {moment(flight?.arivalDate).format("HH:mm")}
                  </td>
                  <td>
                    &nbsp;&nbsp;&nbsp;
                    <span className="text-accent">Arrival :</span>
                    {flight?.destinationCity} ({flight?.destinationAirportCode})
                  </td>
                  <td></td>
                  <td>{flight?.airlineModel}</td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      })}

      <div className="notice-container">
        <div className="mt-4">
          <p className="notice-header">Import ant Notice For Travelers</p>
        </div>

        <div className="px-3">
          <div className="notice">
            <h5 className="notice-title">Important Notice:</h5>
            <p className="notice-text">
              Carriage and other services provided by the carrier are subject to
              conditions of carriage which are here by incorporated by
              reference. These conditions may be obtained from the issuing
              carrier.
            </p>
          </div>

          <div className="notice">
            <h5 className="notice-title">Passport/Visa/Health:</h5>
            <p className="notice-text">
              Please ensure that you have all the required travel documents for
              your entire journey - i.e. valid passport & necessary Visas - and
              that you have had the recommended vaccinations/immunizations for
              your destination(s).
            </p>
          </div>

          <div className="notice">
            <h5 className="notice-title">Carry-on Baggage Allowance:</h5>
            <p className="notice-text">
              LIMIT: 1 Carry-On bag per passenger / SIZE LIMIT: 22in x 15in x
              8in (L+W+H=45 inches) / WEIGHT LIMIT: Max weight 7 kg / 15 lb.
            </p>
          </div>

          <div className="notice">
            <h5 className="notice-title">Reporting Time:</h5>
            <p className="notice-text">
              Flights open for check-in 1 hour before scheduled departure time
              on domestic flights and 3 hours before scheduled departure time on
              international flights. Passengers must check-in 1 hour before
              flight departure. Check-in counters close 30 minutes before flight
              departure for domestic, and 90 minutes before the scheduled
              departure for international flights.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

export default TicketCopy;

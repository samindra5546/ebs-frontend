import React from "react";

const TicketCopy = () => {
  return (
    <div className="card p-5 ticket-invoice-container">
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
            <div className="mt-4">
              <img
                src="/src/images/report/e-ticket.png"
                alt="e-ticket"
                width={150}
              />
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="text-end">
            <p className="" style={{ fontSize: "18px" }}>
              www.firsttrip.com
            </p>
            <div className="">
              <span className="" style={{ fontSize: "18px" }}>
                <b>Airline PNR &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</b>
              </span>
              <img
                src="/src/images/report/tc_barcode.png"
                alt="e-ticket"
                width={180}
              />
              <p>
                <span style={{ fontSize: "18px" }}>
                  <b>
                    Booking ID &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                  </b>
                </span>{" "}
                <span style={{ fontSize: "18px" }}>FTX12345678912345</span>
              </p>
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
              <th>
                <b>&nbsp;&nbsp;&nbsp;Type</b>
              </th>
              <th>
                <b>Contact Number</b>
              </th>
              <th>
                <b>E-ticket Number</b>
              </th>
              <th>
                <b>Ticket Issue Date</b>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-right-dashed bottom-semicircle-border">
                Mr SAMIN YASER
              </td>
              <td>&nbsp;&nbsp;&nbsp;Adult</td>
              <td>+8801966744173</td>
              <td>9989667441731</td>
              <td>23-07-09, Sun</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="ticket-header-container">
        <p className="ticket-header-text">Flight Details</p>
      </div>

      <div className="mt-3 ticker-card-container">
        <table className="table table-sm table-borderless">
          <thead>
            <tr className="table-auxilary-header">
              <td
                colSpan={2}
                className="border-right-dashed top-semicircle-border airplane-link-logo"
              >
                <h5 className="mb-0">DHAKA</h5>
                <p className="mb-0">Shahjalal International Airport</p>
              </td>
              <td></td>
              <td colSpan={4}>
                <h5 className="mb-0">DUBAI</h5>
                <p className="mb-0">Dubai International Airport</p>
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
              <td>12 Jul 2023</td>
              <td className="border-right-dashed">19:15</td>
              <td>
                &nbsp;&nbsp;&nbsp;
                <span className="text-accent">Departs:</span> Dhaka (DAC)
              </td>
              <td>3hr 55min</td>
              <td>
                <b>BG-386</b> <br />C (C)
              </td>
              <td>
                <b>Adult</b> <br />
                check in: 40 kg
              </td>
            </tr>

            <tr>
              <td>12 Jul 2023</td>
              <td className="border-right-dashed bottom-semicircle-border">
                23:10
              </td>
              <td>
                &nbsp;&nbsp;&nbsp;
                <span className="text-accent">Arrival :</span> Dubai (DXB)
              </td>
              <td></td>
              <td>Boeing 738</td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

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
};

export default TicketCopy;

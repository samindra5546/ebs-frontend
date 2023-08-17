import React from "react";
import "./TicketCopy.css";

const TicketCopy = () => {
  return (
    <div className="card py-3">
      {/* header start*/}
      <div className="row">
        <div className="col-md-6">
          <div className="px-3">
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
          <div className="px-3 text-end">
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

      <div className="px-4">
        <div
          style={{
            width: "100%",
            height: "20px",
            borderBottom: "dashed 3px #703e97",
            textAlign: "center",
          }}
        >
          <div className="custom-button">
            <button className="btn" style={{ letterSpacing: "2px" }}>
              <b>Passenger Info</b>
            </button>
          </div>
        </div>
      </div>

      <div className="px-3">
        <div
          className="mt-5 px-3 py-2"
          style={{
            borderStyle: "solid",
            borderWidth: "3px",
            borderColor: "gray",
            borderRadius: "5px",
          }}
        >
          <table className="table table-sm table-borderless">
            <tbody>
              <tr
                style={{
                  backgroundColor: "#F5F5F5",
                  color: "#703e97",
                  fontSize: "16px",
                }}
              >
                <td style={{ borderRight: "3px dashed gray" }}>
                  <b>Name</b>
                </td>
                <td>
                  <b>&nbsp;&nbsp;&nbsp;Type</b>
                </td>
                <td>
                  <b>Contact Number</b>
                </td>
                <td>
                  <b>E-ticket Number</b>
                </td>
                <td>
                  <b>Ticket Issue Date</b>
                </td>
              </tr>
              <tr
                style={{
                  fontSize: "16px",
                }}
              >
                <td style={{ borderRight: "3px dashed gray" }}>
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
      </div>

      <div className="px-4 mt-5">
        <div
          style={{
            width: "100%",
            height: "20px",
            borderBottom: "dashed 3px #703e97",
            textAlign: "center",
          }}
        >
          <div className="custom-button">
            <button className="btn" style={{ letterSpacing: "2px" }}>
              <b>Flight Details</b>
            </button>
          </div>
        </div>
      </div>

      <div className="px-3">
        <div
          className="mt-5 px-3 py-2"
          style={{
            borderStyle: "solid",
            borderWidth: "3px",
            borderColor: "gray",
            borderRadius: "5px",
          }}
        >
          {/* <div className="row">
            <div className="col-md-8 d-flex justify-content-between">
              <div>
                <h3 className="mb-0">DHAKA</h3>
                <p className="mb-0" style={{ fontSize: "16px" }}>
                  Shahjalal International Airport
                </p>
              </div>
              <div className="mt-3">
                <img
                  src="/src/images/report/flight_arrow.png"
                  alt="e-ticket"
                  width={180}
                />
              </div>
              <div>
                <h3 className="mb-0">DUBAI</h3>
                <p className="mb-0" style={{ fontSize: "16px" }}>
                  Dubai International Airport
                </p>
              </div>
            </div>
            <div className="col-md-4"></div>
          </div> */}
          <table className="table table-sm table-borderless">
            <tbody>
              <tr
                style={{
                  fontSize: "16px",
                }}
              >
                <td colSpan={2} style={{ borderRight: "3px dashed gray" }}>
                  <h3 className="mb-0">DHAKA</h3>
                  <p className="mb-0" style={{ fontSize: "16px" }}>
                    Shahjalal International Airport
                  </p>
                </td>
                <td>
                  <img
                    src="/src/images/report/flight_arrow.png"
                    alt="e-ticket"
                    width={180}
                  />
                </td>
                <td colSpan={2}>
                  <h3 className="mb-0">DUBAI</h3>
                  <p className="mb-0" style={{ fontSize: "16px" }}>
                    Dubai International Airport
                  </p>
                </td>

                <td></td>
              </tr>

              <tr
                style={{
                  backgroundColor: "#F5F5F5",
                  color: "#703e97",
                  fontSize: "16px",
                }}
              >
                <td>
                  <b>Date</b>
                </td>
                <td style={{ borderRight: "3px dashed gray" }}>
                  <b>Time</b>
                </td>
                <td>
                  <b>&nbsp;&nbsp;&nbsp;Flight info</b>
                </td>
                <td>
                  <b>Flight Time</b>
                </td>
                <td>
                  <b>Flight Number</b>
                </td>
                <td>
                  <b>Baggage</b>
                </td>
              </tr>
              <tr
                style={{
                  fontSize: "16px",
                }}
              >
                <td>12 Jul 2023</td>
                <td style={{ borderRight: "3px dashed gray" }}>19:15</td>
                <td>
                  &nbsp;&nbsp;&nbsp;
                  <span style={{ color: "#703e97" }}>Departs:</span> Dhaka (DAC)
                </td>
                <td>3hr 55min</td>
                <td>
                  {" "}
                  <b>BG-386</b> <br />C (C)
                </td>
                <td>
                  <b>Adult</b> <br />
                  check in: 40 kg
                </td>
              </tr>

              <tr
                style={{
                  fontSize: "16px",
                }}
              >
                <td>12 Jul 2023</td>
                <td style={{ borderRight: "3px dashed gray" }}>23:10</td>
                <td>
                  &nbsp;&nbsp;&nbsp;
                  <span style={{ color: "#703e97" }}>Arrival :</span> Dubai
                  (DXB)
                </td>
                <td></td>
                <td>Boeing 738</td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4">
          <p
            className="px-3 py-1"
            style={{
              backgroundColor: "#703e97",
              color: "#FFFFFF",
              borderRadius: "8px",
              fontSize: "16px",
            }}
          >
            Import ant Notice For Travelers
          </p>
        </div>

        <div className="px-3">
          <div>
            <h4>E-Ticket Notice:</h4>
            <p style={{ fontSize: "15px" }}>
              Carriage and other services provided by the carrier are subject to
              conditions of carriage which are here by incorporated by
              reference. These conditions may be obtained from the issuing
              carrier.
            </p>
          </div>

          <div className="mt-1">
            <h4>Passport/Visa/Health:</h4>
            <p style={{ fontSize: "15px" }}>
              Please ensure that you have all the required travel documents for
              your entire journey - i.e. valid passport & necessary Visas - and
              that you have had the recommended vaccinations/immunizations for
              your destination(s).
            </p>
          </div>

          <div className="mt-1">
            <h4>Carry-on Baggage Allowance:</h4>
            <p style={{ fontSize: "15px" }}>
              LIMIT: 1 Carry-On bag per passenger / SIZE LIMIT: 22in x 15in x
              8in (L+W+H=45 inches) / WEIGHT LIMIT: Max weight 7 kg / 15 lb.
            </p>
          </div>

          <div className="mt-1">
            <h4>Reporting Time:</h4>
            <p style={{ fontSize: "15px" }}>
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

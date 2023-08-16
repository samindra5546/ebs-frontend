import React from "react";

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
              <img src="/src/images/e-ticket.png" alt="e-ticket" width={150} />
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
                src="/src/images/tc_barcode.png"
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
  );
};

export default TicketCopy;

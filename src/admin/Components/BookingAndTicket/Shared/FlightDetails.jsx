import React from "react";

const FlightDetails = () => {
  return (
    <div>
      <div className=" table-responsive">
        <table className="table table-borderless table-information">
          <tbody className="">
            <tr className="title">
              <th></th>
              <th>Departure</th>
              <th>Arrival</th>
              <th>Flight Number</th>
              <th>Duration</th>
              <th>Baggage</th>
            </tr>
            <tr className="data">
              <td>
                <input type="checkbox" name="" id="" />
              </td>
              <td>
                DAC(Dhaka, Bangladesh) <br /> Shahjala International Airport{" "}
                <br />
                12 Jul 2023 01:15
              </td>
              <td>
                DXB(Dubai, DXB) <br />
                Dubai International Airport <br />
                13 Jul 2023 05:10
              </td>
              <td>
                BG-375 <br />
                Economy(C) <br />
                Boieng 738
              </td>
              <td>3hr 55min</td>
              <td>
                Adult <br /> Check in: 40kg
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="d-flex justify-content-center gap-3 flight-details">
        <button className="btn">
          MARK AS <b>ISSUED</b>
        </button>
        <button className="btn">
          MARK AS <b>REFUNDED</b>
        </button>
      </div>
    </div>
  );
};

export default FlightDetails;

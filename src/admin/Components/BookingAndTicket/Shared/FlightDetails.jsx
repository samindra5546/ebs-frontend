import React from "react";

const FlightDetails = () => {
  return (
    <div className="">
      {/* <div className="row">
        <div className="col-7">
          <div className="d-flex justify-content-between">
            <div>
              <p>DHAKA</p>
              <p>shahjala inernational</p>
            </div>
            <div>
              <p>DUBAI</p>
              <p>dubai international airport</p>
            </div>
          </div>
        </div>
        <div className="col-5 text-end airlines-name">
          <p>
            <span className="">Biman Bangladesh Airlines</span>
          </p>
        </div>
      </div>
      <div className="row g-0 ">
        <div className="col-1">
          <p className="title px-2 border-t-l">Date</p>
        </div>
        <div className="col-1">
          <p className="title px-2 ps-4">Time</p>
        </div>
        <div className="col-10">
          <div className="row g-0 ">
            <div className="col-3">
              <p className="title ps-5">Flight Info</p>
            </div>
            <div className="col-3">
              <p className="title ps-4">Flight Time</p>
            </div>
            <div className="col-3">
              <p className="title">Flight Number</p>
            </div>
            <div className="col-3">
              <p className="title border-t-r">Baggage</p>
            </div>
          </div>
        </div>
      </div>
      <div className="row g-0 ">
        <div className="col-2">
          <div className="d-flex justify-content-between">
            <p className="px-2">12 Jul 2023</p>
            <p className="px-2">19:15</p>
          </div>
          <div className="d-flex justify-content-between">
            <p className="px-2">12 Jul 2023</p>
            <p className="px-2">19:15</p>
          </div>
        </div>
        <div className="col-10">
          <div className="row g-0">
            <div className="col-3">
              <p className="ps-5">
                <span>Departs:</span>Dhaka(DAC)
              </p>
              <p className="ps-5">
                <span>Arrival:</span>Kualalumpur(KUL)
              </p>
            </div>
            <div className="col-3">
              <p className="ps-4">3hr 55min</p>
            </div>
            <div className="col-3">
              <p>BG 368</p>
              <p>C (C)</p>
            </div>
            <div className="col-3">
              <p>
                <b>Adult</b>
              </p>
              <p>check in:40 kg</p>
            </div>
          </div>
        </div>
      </div> */}
      <table className="table table-responsive table-borderless header-info">
        <tbody className="data">
          <tr>
            <td colSpan={2}>DHAKA</td>
            <td>DUBAI</td>
            <td colSpan={4} className="text-end airlines-name">
              <p>
                <span>Biman Bangladesh Airlines</span>
              </p>
            </td>
          </tr>
          <tr>
            <td colSpan={2}>shahjala international</td>
            <td>dubai international airport</td>
          </tr>
          <tr className="title border-rdius">
            <th>Date</th>
            <th>Time</th>
            <th>Flight Info</th>
            <th>Flight Time</th>
            <th>Flight Number</th>
            <th>Baggage</th>
          </tr>
          <tr className="data">
            <td>12-Jul-2023</td>
            <td>16:33</td>
            <td>Departs: Dhaka(DAC)</td>
            <td>3hr 55min</td>
            <td>BG-375</td>
            <td>Adult</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default FlightDetails;

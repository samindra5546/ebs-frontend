import React from "react";

const PassengerInfo = () => {
  return (
    <div>
      <table className="table table-responsive table-borderless header-info">
        <tbody>
          <tr className="title">
            <th>Name</th>
            <th>Type</th>
            <th>Contact Number</th>
            <th>E-ticket Number</th>
            <th>Ticket Issue Date</th>
          </tr>
          <tr className="data">
            <td>Mr SAMIN YASER</td>
            <td>Adult</td>
            <td>017432383737</td>
            <td>7657667867</td>
            <td>23-07-09, Sun</td>
          </tr>
          <tr className="data">
            <td>Mr SAMIN YASER</td>
            <td>Adult</td>
            <td>017432383737</td>
            <td>7657667867</td>
            <td>23-07-09, Sun</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default PassengerInfo;

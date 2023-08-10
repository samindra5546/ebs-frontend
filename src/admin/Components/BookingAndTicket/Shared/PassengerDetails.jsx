import React from "react";

const PassengerDetails = () => {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Name</th>
            <th>Type</th>
            <th>Contact Number</th>
            <th>E-mail</th>
            <th>E-ticket Number</th>
            <th>Ticket Issue Date</th>
          </tr>
          <tr className="data">
            <td>Mr SAMIN YASER</td>
            <td>Adult</td>
            <td>017432383737</td>
            <td>samin.yaser@triplover.com</td>
            <td>7657667867</td>
            <td>23-07-09, Sun</td>
          </tr>
          <tr className="data">
            <td>Mr SAMIN YASER</td>
            <td>Adult</td>
            <td>017432383737</td>
            <td>samin.yaser@triplover.com</td>
            <td>7657667867</td>
            <td>23-07-09, Sun</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default PassengerDetails;

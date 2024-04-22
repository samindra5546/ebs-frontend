import React from 'react';
import { Table } from 'react-bootstrap';
import FlightArrowIcon from '../../../../../../images/report/flight_arrow_v2.png';

const FlightItinenary = ({ flightList = [] }) => {
  return (
    <div className="invoice-secondary-table-container table-first-cell-dashed-border">
      <Table>
        <thead>
          <tr>
            <th>
              <p className="fw-bold">Departing</p>
            </th>
            <th>
              <p className="fw-bold">DAC &#8640; DXB</p>
            </th>
            <th colSpan={2}>
              <p className="text-end">Total Journey Time: 1h 00m</p>
            </th>
          </tr>
        </thead>
        <tbody>
          {flightList.map((passenger, index) => {
            return (
              <tr key={index}>
                <td>
                  <div className="d-flex flex-column align-items-center justify-content-center">
                    <div className="airline-logo">
                      <img src="https://placehold.co/400" alt="" />
                    </div>
                    <p className="fw-bold fs-14 lh-sm">BG-386</p>
                    <p className="fs-12">Boeing 738</p>
                  </div>
                </td>
                <td>
                  <div className="w-100">
                    <p>
                      <small>Dhaka</small>
                    </p>
                    <p className="text-wrap">
                      <strong>DAC- Shahjalal International Airport </strong>
                    </p>
                    <p className="lh-sm mt-2">
                      <small>10:00am, 12 Jul 2023</small>
                      <br />
                      <small>Terminal 1</small>
                    </p>
                  </div>
                </td>
                <td>
                  <div className="d-flex flex-column align-items-center justify-content-center">
                    <div className="flight-arrow-icon">
                      <img src={FlightArrowIcon} alt="" />
                    </div>
                    <p>Economy (S)</p>
                  </div>
                </td>
                <td>
                  <div>
                    <p>
                      <small>Dubai</small>
                    </p>
                    <p className="text-wrap">
                      <strong>DXB- Dubai International Airport </strong>
                    </p>
                    <p className="lh-sm mt-2">
                      <small>10:00am, 12 Jul 2023</small>
                      <br />
                      <small>Terminal 1</small>
                    </p>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
};

export default FlightItinenary;

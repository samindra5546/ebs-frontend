import React from 'react';
import { Table } from 'react-bootstrap';
import FlightIcon from '../../../../../../images/report/flight_icon.png';

const BaggageAllowence = ({ flightList = [] }) => {
  return (
    <div className="break-avoid invoice-secondary-table-container table-first-cell-dashed-border mt-5">
      <Table>
        <thead>
          <tr>
            <th>
              <p className="fw-bold">Baggage Allowence</p>
            </th>
            <th colSpan={3}></th>
          </tr>
        </thead>
        <tbody>
          {flightList.map((passenger, index) => {
            return (
              <tr key={index}>
                <td>
                  <div className="d-flex align-items-center justify-content-between px-2">
                    <h5 className="m-0 fw-bold">DAC</h5>
                    <div className="flight-icon-container">
                      <img src={FlightIcon} alt="" />
                    </div>
                    <h5 className="m-0 fw-bold">DXB</h5>
                  </div>
                </td>
                <td>
                  <div className="w-100">
                    <p className="fw-bold">
                      <small>ADT</small>
                    </p>
                    <p className="lh-sm">
                      <small>Carry-on • 1 piece</small>
                    </p>
                    <p className="lh-sm mt-2">
                      <small>
                        Check-in • 1 piece,
                        <br /> 23KG/50LBS
                        <br /> Length: 158CM/62IN
                      </small>
                    </p>
                  </div>
                </td>
                <td>
                  <div className="w-100">
                    <p className="fw-bold">
                      <small>CHD</small>
                    </p>
                    <p className="lh-sm">
                      <small>Carry-on • 1 piece</small>
                    </p>
                    <p className="lh-sm mt-2">
                      <small>
                        Check-in • 1 piece,
                        <br /> 23KG/50LBS
                        <br /> Length: 158CM/62IN
                      </small>
                    </p>
                  </div>
                </td>
                <td>
                  <div className="w-100">
                    <p className="fw-bold">
                      <small>INF</small>
                    </p>
                    <p className="lh-sm">
                      <small>Carry-on • 1 piece</small>
                    </p>
                    <p className="lh-sm mt-2">
                      <small>
                        Check-in • 1 piece,
                        <br /> 23KG/50LBS
                        <br /> Length: 158CM/62IN
                      </small>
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

export default BaggageAllowence;

import React from 'react';
import { Table } from 'react-bootstrap';
import FlightArrowIcon from '../../../../../../images/report/flight_arrow_v2.png';
import { invoiceDateFormatter } from '../../../../../../utilities/dateFormatter';

const FlightItinenary = ({
  flightList = [],
  segmentName = '',
  segmentRoute = '',
  segmentDuration = ''
}) => {
  const [fromAirport, toAirport] = segmentRoute.split('-');

  return (
    <div className="invoice-secondary-table-container table-first-cell-dashed-border">
      <Table>
        <thead>
          <tr>
            <th>
              <p className="fw-bold">{segmentName}</p>
            </th>
            <th>
              <p className="fw-bold">
                {fromAirport} &#8640; {toAirport}
              </p>
            </th>
            <th colSpan={2}>
              <p className="text-end">Total Journey Time: {segmentDuration}</p>
            </th>
          </tr>
        </thead>
        <tbody>
          {flightList.map((flightData, index) => {
            return (
              <tr key={index}>
                <td>
                  <div className="d-flex flex-column align-items-center justify-content-center">
                    <div className="airline-logo">
                      <img
                        src={`https://fstuploaddocument.s3.ap-southeast-1.amazonaws.com/AirlineLogosV2/${flightData?.airlineCode}.svg`}
                        alt={flightData?.airlineCode}
                        crossOrigin="anonymous"
                      />
                    </div>
                    <h5 className="fw-bold lh-sm m-0">
                      {flightData?.airlineCode}-{flightData?.flightNumber}
                    </h5>
                    <h6>{flightData?.airlineModel}</h6>
                  </div>
                </td>
                <td>
                  <div className="w-100">
                    <p>
                      <small>{flightData?.originCity}</small>
                    </p>
                    <p className="text-wrap lh-sm">
                      <strong>
                        {flightData?.originAirportCode}-{' '}
                        {flightData?.originAirportName}
                      </strong>
                    </p>
                    <p className="lh-sm mt-2">
                      <small>
                        {invoiceDateFormatter(flightData?.depatureDate, false)}
                      </small>
                      <br />
                      {!!flightData?.originTerminal && (
                        <small>
                          <small>Terminal {flightData?.originTerminal}</small>
                        </small>
                      )}
                    </p>
                  </div>
                </td>
                <td>
                  <div className="d-flex flex-column align-items-center justify-content-center">
                    <div className="flight-arrow-icon">
                      <img src={FlightArrowIcon} alt="" />
                    </div>
                    <p>
                      {flightData?.cabinClass} ({flightData?.bookingClass})
                    </p>
                  </div>
                </td>
                <td>
                  <div className="w-100">
                    <p>
                      <small>{flightData?.destinationCity}</small>
                    </p>
                    <p className="text-wrap lh-sm">
                      <strong>
                        {flightData?.destinationAirportCode}-{' '}
                        {flightData?.destinationAirportName}
                      </strong>
                    </p>
                    <p className="lh-sm mt-2">
                      <small>
                        {invoiceDateFormatter(flightData?.arivalDate, false)}
                      </small>
                      <br />
                      {!!flightData?.destinationTerminal && (
                        <small>
                          Terminal {flightData?.destinationTerminal}
                        </small>
                      )}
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

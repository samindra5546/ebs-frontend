import React from 'react';
import { Table } from 'react-bootstrap';
import flyPlaneIcon from '../../../../../../images/invoice/flyPlane.svg';
import { invoiceDateFormatter } from '../../../../../../utilities/dateFormatter';

const FlightItinenary = ({
  flightList = [],
  segmentName = '',
  departureAirportCode = '',
  arrivalAirportCode = '',
  segmentDuration = ''
}) => {
  return (
    <div className="invoice-secondary-table-container table-first-cell-dashed-border">
      <Table>
        <thead>
          <tr>
            <th>
              <p className="font-w600">{segmentName}</p>
            </th>
            <th>
              <p className="font-w600">
                {departureAirportCode} &#8640; {arrivalAirportCode}
              </p>
            </th>
            <th colSpan={2}>
              <p className="text-end fw-normal text-dark">
                Total Journey Time: {segmentDuration}
              </p>
            </th>
          </tr>
        </thead>
        <tbody>
          {flightList.map((flightData, index) => {
            return (
              <tr key={index + 1}>
                <td>
                  <div className="d-flex flex-column align-items-center justify-content-center">
                    <div className="airline-logo">
                      <img
                        src={`https://fstuploaddocument.s3.ap-southeast-1.amazonaws.com/AirlineLogosV2/${flightData?.airlineCode}.png`}
                        alt={flightData?.airlineCode}
                        crossOrigin="anonymous"
                      />
                    </div>
                    <h5 className="fw-semibold lh-sm m-0">
                      {flightData?.airlineCode}-{flightData?.flightNumber}
                    </h5>
                    <h6 className="fw-normal mb-0">
                      {flightData?.airlineModel}
                    </h6>
                    <h5 className="fw-semibold lh-sm m-0 text-center">
                      {flightData?.airlineName}
                    </h5>
                  </div>
                </td>

                <td className="align-top">
                  <div className="w-100">
                    <p>
                      <small>{flightData?.originCity}</small>
                    </p>
                    <p className="text-wrap text-break lh-sm font-w600">
                      {flightData?.originAirportCode}-{' '}
                      {flightData?.originAirportName}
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
                      <img src={flyPlaneIcon} alt="fly-icon" />
                    </div>
                    <p>
                      {flightData?.cabinClass} ({flightData?.bookingClass})
                    </p>
                  </div>
                </td>

                <td className="align-top">
                  <div className="w-100">
                    <p>
                      <small>{flightData?.destinationCity}</small>
                    </p>
                    <p className="text-wrap text-break lh-sm font-w600">
                      {flightData?.destinationAirportCode}-{' '}
                      {flightData?.destinationAirportName}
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

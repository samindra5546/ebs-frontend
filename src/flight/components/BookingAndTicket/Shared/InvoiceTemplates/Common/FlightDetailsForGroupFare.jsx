import { Table } from "react-bootstrap";
import FlightIcon from '../../../../../../images/report/flight_icon.png';
import { dateFormatter, prettyDateTime } from "../../../../../../utilities/dateFormatter";

export default function FlightDetailsForGroupFare({flightData = {}}) {
  const {originAirportCode, originAirportName, destinationAirportCode, destinationAirportName, journeyDate, returnDate} = flightData;

  return (
    <div className="table-first-cell-dashed-border flight-details-container">
      <Table>
        <thead>
          <tr>
            <th>
              <p className="fw-bold">{flightData?.tripTypeName || 'N/A'}</p>
            </th>
            <th>
              <p className="fw-bold d-inline-flex gap-1">
                <div>{originAirportCode || 'N/A'}</div>
                <div className="poisition-relative arrow-container">
                  <span>&#8640;</span>
                  <span className="position-absolute second-arrow d-inline-block">&#8640;</span>
                </div>
                <div>{destinationAirportCode || 'N/A'}</div>
              </p>
            </th>
            <th colSpan={2}>
              <p className="text-end r">Requested Id: {flightData?.bookingCode || 'N/A'}</p>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              {/* jouney */}
              <div className="d-flex gap-3 align-items-center">
                <div className="flight-icon-container">
                  <img src={FlightIcon} alt="flight-icon" />
                </div>

                <div className="d-flex flex-column gap-0">
                  <strong>Departing</strong>
                  <span>{dateFormatter(journeyDate)}</span>
                </div>
              </div>
            </td>

            <td className="align-bottom">Dhaka</td>
            <td></td>
            <td className="align-bottom">Dubai</td>
          </tr>

          <tr>
            <td>
              {/* return */}
              <div className="d-flex gap-3 align-items-center">
                <div className="flight-icon-container return-flight-icon">
                  <img src={FlightIcon} alt="flight-icon" />
                </div>

                <div className="d-flex flex-column gap-0">
                  <strong>Returning</strong>
                  <span>{dateFormatter(returnDate)}</span>
                </div>
              </div>
            </td>

            <td>
              <strong>
                DAC- Shahjalal
                International Airport
              </strong>
            </td>

            <td>
              <div className="between-lines">
                <div className="circle-1"></div>
                <div className="circle-2"></div>
              </div>
            </td>

            <td>
              <strong>DXB- Dubai
                International Airport</strong>
            </td>
          </tr>

          <tr>
            <td>
              {/* dsd */}
            </td>
            <td colSpan={3} className="text-dark">
              <div className="sit-info d-flex justify-content-center align-items-center gap-5">
                <div className="item-1 text-end">
                  <p>Economy (S)</p>
                  <p>Premium Economy (F)</p>
                </div>
                
                <div className="item-2 text-start">
                <p>12 Infants</p>
                <p>14 Infants</p>
                </div>
              </div>
            </td>
          </tr>

          <tr>
            <td className="text-center align-top p-0 m-0">
              {/* flight-info */}
              <strong className="d-inline-block">Flight Info</strong>
            </td>

            {/* <td colSpan={3}>
              <div>
                dd
              </div>
            </td> */}

            <td colSpan={3}>
              <div className="addition-flight-info">
                <p className="p-0 m-0">
                  Carrier: Air Astra | PNR: 005ZXX
                </p>
                <p className="p-0 m-0">
                  Departing Flight: 2A-441 | Time: 08:00 - 09:05 | 12 Pax
                </p>
                <p className="p-0 m-0">
                  Returning Flight: 2A-443 | Time: 08:00 - 09:05 | 14 Pax</p>
              </div>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  )
}

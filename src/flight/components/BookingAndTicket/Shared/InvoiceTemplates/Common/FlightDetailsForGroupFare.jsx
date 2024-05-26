import { Table } from "react-bootstrap";
import FlightIcon from '../../../../../../images/report/flight_icon.png';
import { dateFormatter } from "../../../../../../utilities/dateFormatter";

export default function FlightDetailsForGroupFare({flightData = {}}) {
  const {
    originAirportCode, 
    originAirportName,
    originCityName,
    destinationAirportCode, 
    destinationAirportName,
    destinationCityName, 
    journeyDate, 
    returnDate,
    serviceDescription,
    bookingClassDetails
  } = flightData;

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
                <span>{originAirportCode || 'N/A'}</span>
                <span className="poisition-relative arrow-container">
                  <span>&#8640;</span>
                  <span className="position-absolute second-arrow d-inline-block">&#8640;</span>
                </span>
                <span>{destinationAirportCode || 'N/A'}</span>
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

            <td className="align-bottom">{originCityName}</td>
            <td></td>
            <td className="align-bottom">{destinationCityName}</td>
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
                {originAirportCode} - <span className="text-wrap">{originAirportName}</span>
              </strong>
            </td>

            <td>
              <div className="between-lines">
                <div className="circle-1"></div>
                <div className="circle-2"></div>
              </div>
            </td>

            <td>
              <strong>{destinationAirportCode}- <span className="text-wrap">{destinationAirportName}</span></strong>
            </td>
          </tr>

          <tr>
            <td>
              {/* dsd */}
            </td>
            <td colSpan={3} className="text-dark">
              <div className="sit-info row justify-content-center align-items-center w-100 mx-0">
                {bookingClassDetails?.map((bcd, index) => (
                  <div key={index + new Date()} className="row">
                    <div key={index} className="col-6 text-end">
                      <p>{bcd?.cabinClassName || ''}</p>
                    </div>

                    <div key={index} className="col-6">
                      <p>{bcd?.numberOfTickets || 0} PAX</p>
                    </div>
                  </div>
                ))}
              </div>
            </td>
          </tr>

          <tr>
            <td className="text-center align-top p-0 m-0">
              {/* flight-info */}
              <strong className="d-inline-block">Flight Info</strong>
            </td>

            <td colSpan={3}>
              <div className="addition-flight-info">
                <p className="pre-wrap">{serviceDescription || ''}</p>
              </div>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  )
}

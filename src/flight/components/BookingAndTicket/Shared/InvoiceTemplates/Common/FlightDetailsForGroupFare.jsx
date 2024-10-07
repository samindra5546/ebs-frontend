import { Table } from 'react-bootstrap';
import flyPlaneIcon from '../../../../../../images/invoice/flyPlane.svg';
import FlightIcon from '../../../../../../images/report/flight_icon.png';
import { dateFormatter } from '../../../../../../utilities/dateFormatter';

export default function FlightDetailsForGroupFare({ flightData = {} }) {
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
    <div className="table-first-cell-dashed-border flight-details-container text-secondary">
      <Table>
        <thead>
          <tr>
            <th>
              <p className="font-w600">{flightData?.tripTypeName || 'N/A'}</p>
            </th>
            <th>
              <p className="font-w600 d-inline-flex gap-1">
                <span>{originAirportCode || 'N/A'}</span>
                <span className="poisition-relative arrow-container">
                  <span>&#8640;</span>
                  <span className="position-absolute second-arrow d-inline-block">
                    &#8640;
                  </span>
                </span>
                <span>{destinationAirportCode || 'N/A'}</span>
              </p>
            </th>
            <th colSpan={2}>
              <p className="text-end r">
                Requested Id: {flightData?.bookingCode || 'N/A'}
              </p>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td className='text-secondary'>
              {/* jouney */}
              <div className="d-flex gap-3 align-items-center">
                <div className="flight-icon-container">
                  <img src={FlightIcon} alt="flight-icon" />
                </div>

                <div className="d-flex flex-column gap-0">
                  <span className="font-w600">Departing</span>
                  <span>{dateFormatter(journeyDate)}</span>
                </div>
              </div>
            </td>

            <td className="align-bottom">{originCityName}</td>
            <td></td>
            <td className="align-bottom">{destinationCityName}</td>
          </tr>

          <tr>
            <td className='text-secondary'>
              {/* return */}
              <div className="d-flex gap-3 align-items-center">
                <div className="flight-icon-container return-flight-icon">
                  <img src={FlightIcon} alt="flight-icon" />
                </div>

                <div className="d-flex flex-column gap-0">
                  <span className="font-w600">Returning</span>
                  <span>{dateFormatter(returnDate)}</span>
                </div>
              </div>
            </td>

            <td className='text-secondary'>
              <span className="font-w600">
                {originAirportCode} -{' '}
                <span className="text-wrap text-break">
                  {originAirportName}
                </span>
              </span>
            </td>

            <td>
              <img src={flyPlaneIcon} alt="fly-icon" />
            </td>

            <td className='text-secondary'>
              <span className="font-w600">
                {destinationAirportCode}-{' '}
                <span className="text-wrap text-break">
                  {destinationAirportName}
                </span>
              </span>
            </td>
          </tr>

          <tr>
            <td>{/* dsd */}</td>
            <td colSpan={3} className="text-dark">
              <div className="sit-info row justify-content-center align-items-center w-100 mx-0">
                {bookingClassDetails?.map((bcd, index) => (
                  <div key={index + new Date()} className="row">
                    <div key={index + 1} className="col-6 text-end">
                      <p>{bcd?.cabinClassName || ''}</p>
                    </div>

                    <div key={index + 1} className="col-6">
                      <p>{bcd?.numberOfTickets || 0} PAX</p>
                    </div>
                  </div>
                ))}
              </div>
            </td>
          </tr>

          <tr>
            <td className="text-center text-secondary align-top p-0 m-0 font-w600">
              {/* flight-info */}
              Flight Info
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
  );
}

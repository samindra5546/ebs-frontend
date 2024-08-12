import { prettyDateTime } from '../../../../utilities/dateFormatter';

const FlightDetails = ({ flightSegment = [] }) => {
  return (
    <div className=" table-responsive">
      <table className="table table-borderless table-information flight-details-table mb-0">
        <tbody className="">
          <tr className="title">
            <th>Departure</th>
            <th>Arrival</th>
            <th>Flight Number</th>
            <th>Duration</th>
            <th>Baggage</th>
          </tr>
          {flightSegment?.map((flight, idx) => {
            return (
              <tr className="data" key={idx}>
                <td>
                  {flight?.originAirportCode} ({flight?.originCity},
                  {flight?.originCountry}) <br /> {flight?.originAirportName}{' '}
                  <br />
                  {prettyDateTime(flight?.depatureDate, true)}
                  <br />
                  Terminal:&nbsp;{flight?.originTerminal ?? 'N/A'}
                </td>

                <td>
                  {flight?.destinationAirportCode} ({flight?.destinationCity},
                  {flight?.destinationCountry}) <br />{' '}
                  {flight?.destinationAirportName} <br />
                  {prettyDateTime(flight?.arivalDate, true)}
                  <br />
                  Terminal:&nbsp;{flight?.destinationTerminal ?? 'N/A'}
                </td>

                <td>
                  {flight?.airlineCode} - {flight?.flightNumber} <br />
                  {flight?.cabinClass}
                  {!!flight?.bookingClass && ' - ' + flight?.bookingClass}
                  <br />
                  {flight?.airlineModel}
                </td>

                <td>{flight?.travelTime}</td>

                <td>
                  {!!flight?.checkInBaggageForAdult && (
                    <span className="text-nowrap">
                      <b>Adult: </b>
                      {flight?.checkInBaggageForAdult}
                    </span>
                  )}
                  {!!flight?.checkInBaggageForChild && (
                    <span className="text-nowrap">
                      <br />
                      <b>Child: </b>
                      {flight?.checkInBaggageForChild}
                    </span>
                  )}
                  {!!flight?.checkInBaggageForInfant && (
                    <span className="text-nowrap">
                      <br />
                      <b>Infant: </b>
                      {flight?.checkInBaggageForInfant}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default FlightDetails;

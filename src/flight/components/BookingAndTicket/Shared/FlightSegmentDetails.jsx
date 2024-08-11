import FlightDetails from './FlightDetails';

export default function FlightSegmentDetails({ flights = [] }) {
  return flights.map((flight, index) => (
    <div key={index} className=" table-responsive">
      <table className="table table-bordered table-information flight-details-table">
        <thead>
          <tr className="title">
            <th className="font-w400 fs-15">{flight?.itinerarySegmentName}</th>
            <th className="font-w400 fs-15">
              {flight?.departureAirportCode} &#8640;{' '}
              {flight?.arrivalAirportCode}
            </th>
            <th className="font-w400 fs-15">
              Total Journey Time: {flight?.totalTravelTime}
            </th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td colSpan={3}>
              <FlightDetails flightSegment={flight?.itinerarySegments} />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  ));
}

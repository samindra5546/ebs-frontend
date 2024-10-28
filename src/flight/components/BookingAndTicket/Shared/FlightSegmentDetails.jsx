import FlightDetails from './FlightDetails';

export default function FlightSegmentDetails({ flights = [] }) {
  return flights.map((flight, index) => (
    <div key={index + 1} className=" table-responsive">
      <table className="table table-bordered table-information flight-details-table">
        <thead>
          <tr className="title">
            <th className="font-w400 fs-15">{flight?.itinerarySegmentName}</th>
            <th className="font-w400 fs-15">
              {flight?.departureAirportCode} &#8640;{' '}
              {flight?.arrivalAirportCode}
            </th>
            <th></th>
            <th></th>
            <th className="font-w400 fs-15 text-end">
              Total Journey Time: {flight?.totalTravelTime} &nbsp;
            </th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td colSpan={5}>
              <FlightDetails flightSegment={flight?.itinerarySegments} />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  ));
}

export function HotelBookingDetails({ hotelDetails = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th style={{ width: `350px` }}>Hotel Info</th>
            <th>Check in date</th>
            <th>Check out date</th>
            <th>Total stay</th>
          </tr>

          <tr>
            <td>
              {hotelDetails?.name && (
                <p className="mb-0 lh-base">{hotelDetails?.name}</p>
              )}
              {hotelDetails?.rating && (
                <p className="mb-0 lh-base">{hotelDetails?.rating}</p>
              )}
              {hotelDetails?.email && (
                <p className="mb-0 lh-base">{hotelDetails?.email}</p>
              )}
              {hotelDetails?.location && (
                <p className="mb-0 lh-base">{hotelDetails?.location}</p>
              )}
            </td>
            <td>{hotelDetails?.checkInDate || 'N/A'}</td>
            <td>{hotelDetails?.checkOutDate || 'N/A'}</td>
            <td>{hotelDetails?.totalStay || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

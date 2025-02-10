
export function HotelDetails  ({ hotelDetails = {} })  {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
        <tr className="title">
          <th>Hotel Info</th>
          <th>Check in date</th>
          <th>Check out date</th>
          <th>Total stay</th>
        </tr>

        <tr className="data">
          <td>
            <span>
              {hotelDetails?.name || 'N/A'}
            </span>
            <span>
              {hotelDetails?.star || 'N/A'}
            </span>
            <span>
              {hotelDetails?.email || 'N/A'}
            </span>
            <span>
              {hotelDetails?.location || 'N/A'}
            </span>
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


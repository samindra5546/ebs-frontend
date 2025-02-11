export function HotelBookingInfo({ bookingInfo = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Booking Number</th>
            <th>Booking Date</th>
            <th>Booking Status</th>
          </tr>

          <tr>
            <td className="fw-bold">{bookingInfo?.id || 'N/A'}</td>
            <td>{bookingInfo?.date || 'N/A'}</td>
            <td>{bookingInfo?.status || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

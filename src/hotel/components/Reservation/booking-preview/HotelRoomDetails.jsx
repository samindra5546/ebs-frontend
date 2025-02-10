export function HotelRoomDetails({ roomDetails = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Type</th>
            <th>Cancellation Policy</th>
            <th>Board</th>
            <th>Special request</th>
            <th>No. of guest</th>
          </tr>

          <tr className="data">
            <td>{roomDetails?.type || 'N/A'}</td>
            <td>{roomDetails?.cancellationPolicy || 'N/A'}</td>
            <td>{roomDetails?.board || 'N/A'}</td>
            <td>{roomDetails?.specialRequest || 'N/A'}</td>
            <td>
              {roomDetails?.noOfAdults}
              {roomDetails?.noOfChild}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

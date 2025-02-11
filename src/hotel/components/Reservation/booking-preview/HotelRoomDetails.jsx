export function HotelRoomDetails({ rooms = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th style={{ width: `220px` }}>Name</th>
            <th style={{ width: `220px` }}>Type</th>
            <th>Refund Policy</th>
            <th>Board</th>
            <th>Special request</th>
          </tr>

          {rooms && Array.isArray(rooms) && (
            <>
              {rooms.map((room, index) => (
                <tr key={index}>
                  <td>{room?.name || 'N/A'}</td>
                  <td>{room?.type || 'N/A'}</td>
                  <td>{room?.cancellationPolicy || 'N/A'}</td>
                  <td>{room?.board || 'N/A'}</td>
                  <td>{room?.specialRequest || 'N/A'}</td>
                </tr>
              ))}
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}

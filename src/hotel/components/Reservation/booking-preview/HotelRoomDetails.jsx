import { formatAdultCount } from '../../../../utilities/formatAdultCount';
import { formatChildCount } from '../../../../utilities/formatChildCount';

export function HotelRoomDetails({ rooms = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th style={{ width: `200px` }}>Type</th>
            <th>Refund Policy</th>
            <th>Board</th>
            <th>Special request</th>
            <th>No. of guest</th>
          </tr>

          {rooms && Array.isArray(rooms) && (
            <>
              {rooms.map((room, index) => (
                <tr key={index}>
                  <td>{room?.type || 'N/A'}</td>
                  <td>{room?.cancellationPolicy || 'N/A'}</td>
                  <td>{room?.board || 'N/A'}</td>
                  <td>{room?.specialRequest || 'N/A'}</td>
                  <td>
                    {room?.noOfAdults !== 0 && (
                      <p className="m-0 lh-base">
                        {formatAdultCount(room?.noOfAdults)}
                      </p>
                    )}

                    {room?.noOfChild !== 0 && (
                      <p className="m-0 lh-base">
                        {formatChildCount(room?.noOfChild)}
                      </p>
                    )}
                  </td>
                </tr>
              ))}
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}

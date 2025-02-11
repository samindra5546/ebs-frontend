import { formatDateWithDay } from '../../../../shared/utils/dateFormatter';
import { pluralizeText } from '../../../../utilities/pluralizeText';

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
                <p className="m-0 mb-1 lh-base">{hotelDetails?.name}</p>
              )}
              {hotelDetails?.rating && (
                <p className="m-0 mb-2 lh-base">{hotelDetails?.rating} Star</p>
              )}
              {hotelDetails?.email && (
                <a
                  href={`mailto:${hotelDetails?.email}`}
                  className="m-0 mb-1 lh-base">
                  {hotelDetails?.email}
                </a>
              )}
              {hotelDetails?.location && (
                <address className="m-0 lh-base">
                  {hotelDetails?.location}
                </address>
              )}
            </td>
            <td>
              {hotelDetails?.checkInDate
                ? formatDateWithDay(hotelDetails?.checkInDate)
                : 'N/A'}
            </td>
            <td>
              {hotelDetails?.checkOutDate
                ? formatDateWithDay(hotelDetails?.checkOutDate)
                : 'N/A'}
            </td>
            <td>
              {hotelDetails?.noOfNights
                ? hotelDetails?.noOfNights +
                  ' ' +
                  pluralizeText({
                    baseText: 'Night',
                    listSize: hotelDetails?.noOfNights
                  })
                : 'N/A'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

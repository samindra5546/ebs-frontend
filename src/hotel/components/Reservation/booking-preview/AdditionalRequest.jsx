import { HotelBookingPreviewTitle } from './HotelBookingPreviewTitle';

export function AdditionalRequest({ requests = [] }) {
  if (requests && Array.isArray(requests) && requests.length == 0) {
    return null;
  }

  return (
    <div>
      <HotelBookingPreviewTitle>Additional Request</HotelBookingPreviewTitle>

      <ul className="policy-list">
        {requests.map((request, index) => (
          <li className="policy-item" key={index}>
            {request}
          </li>
        ))}
      </ul>
    </div>
  );
}


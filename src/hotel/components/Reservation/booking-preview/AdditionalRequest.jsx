import { HotelBookingPreviewTitle } from './HotelBookingPreviewTitle';
import { getTruePropertiesAsNormalCase } from '../../../utils';

export function AdditionalRequest({ requests = [] }) {
  // handle both array of strings and object with boolean properties
  const processedRequests = Array.isArray(requests)
    ? requests
    : getTruePropertiesAsNormalCase(requests);

  if (!processedRequests || processedRequests.length === 0) {
    return null;
  }

  return (
    <div>
      <HotelBookingPreviewTitle>Additional Request</HotelBookingPreviewTitle>

      <ul className="policy-list">
        {processedRequests.map((request, index) => (
          <li className="policy-item" key={index}>
            {request}
          </li>
        ))}
      </ul>
    </div>
  );
}


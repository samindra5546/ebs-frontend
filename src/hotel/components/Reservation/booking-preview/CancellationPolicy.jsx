import { HotelBookingPreviewTitle } from './HotelBookingPreviewTitle';

export function CancellationPolicy({ policies = [] }) {
  if (policies && Array.isArray(policies) && policies.length == 0) {
    return null;
  }

  return (
    <div>
      <HotelBookingPreviewTitle>Cancellation Policies</HotelBookingPreviewTitle>

      <ul className="policy-list">
        {policies.map((policy, index) => (
          <li className="policy-item" key={index}>
            {policy?.policyText}
          </li>
        ))}
      </ul>
    </div>
  );
}


import { formatAdultCount } from '../../../../utilities/formatAdultCount';
import { formatChildCount } from '../../../../utilities/formatChildCount';

export function HotelBookingCustomerInfo({ customerInfo = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>No. of guest</th>
          </tr>

          <tr>
            <td className="fw-bold">{customerInfo?.customerName || 'N/A'}</td>
            <td>
              {customerInfo?.customerEmail ? (
                <a
                  href={`mailto:${customerInfo?.customerEmail}`}
                  className="m-0 mb-1 lh-base">
                  {customerInfo?.customerEmail}
                </a>
              ) : (
                'N/A'
              )}
            </td>
            <td>
              {customerInfo?.customerContact ? (
                <a href={`tel:${customerInfo?.customerContact}`}>
                  {customerInfo?.customerContact}
                </a>
              ) : (
                'N/A'
              )}
            </td>
            <td>
              {customerInfo?.noOfAdult && (
                <>{formatAdultCount(customerInfo?.noOfAdult)}</>
              )}

              <br />

              {!!customerInfo?.noOfChild &&
                formatChildCount(customerInfo?.noOfChild)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}


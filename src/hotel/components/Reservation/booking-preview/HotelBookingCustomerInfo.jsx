export function HotelBookingCustomerInfo({ customerInfo = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
          </tr>

          <tr>
            <td>{customerInfo?.customerName || 'N/A'}</td>
            <td>{customerInfo?.customerEmail || 'N/A'}</td>
            <td>{customerInfo?.customerContact || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

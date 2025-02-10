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

          <tr className="data">
            <td>{customerInfo?.name || 'N/A'}</td>
            <td>{customerInfo?.email || 'N/A'}</td>
            <td>{customerInfo?.phone || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

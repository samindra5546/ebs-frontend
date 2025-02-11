export function HotelPaymentDetailsInfo({ paymentDetails = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Total Paid</th>
            <th>Payment Method</th>
            <th>Refunded</th>
          </tr>

          <tr>
            <td>{paymentDetails?.totalPaid || 'N/A'}</td>
            <td>{paymentDetails?.paymentMethodName || 'N/A'}</td>
            <td>{paymentDetails?.refundedAmount || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

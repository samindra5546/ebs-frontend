export function HotelPaymentDetailsInfo({ paymentDetails = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Total Paid</th>
            <th>Transaction ID</th>
            <th>Payment Method</th>
            <th>Refund Amount</th>
          </tr>

          <tr>
            <td>{paymentDetails?.totalPaid || 'N/A'}</td>
            <td>{paymentDetails?.transactionId || 'N/A'}</td>
            <td>{paymentDetails?.paymentMethodName || 'N/A'}</td>
            <td>{paymentDetails?.refundedAmount || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}


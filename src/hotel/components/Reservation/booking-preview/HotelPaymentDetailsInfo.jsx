export function HotelPaymentDetailsInfo({ paymentDetails = {} }) {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Transaction ID</th>
            <th>Payment Method</th>
            <th className="text-end">
              Total Paid ({paymentDetails?.currencyCode})
            </th>
            <th className="text-end">
              Refund Amount ({paymentDetails?.currencyCode})
            </th>
            <th className="text-end">
              Cancellation Charge ({paymentDetails?.currencyCode})
            </th>
          </tr>

          <tr>
            <td>{paymentDetails?.transactionId || 'N/A'}</td>
            <td>{paymentDetails?.paymentMethodName || 'N/A'}</td>
            <td className="text-end">{paymentDetails?.totalPaid || 'N/A'}</td>
            <td className="text-end">
              {paymentDetails?.refundAmount || 'N/A'}
            </td>
            <td className="text-end">
              {paymentDetails?.cancellationChargeAmount || 'N/A'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}


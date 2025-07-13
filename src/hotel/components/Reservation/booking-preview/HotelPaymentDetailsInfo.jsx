import { formatAmount } from '../../../../shared/utils/numberFormat';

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
            <td>
              <span>T.ID: {paymentDetails?.transactionId || 'N/A'}</span>
              <br />
              <span>
                G.T. ID: {paymentDetails?.paymentGatewayTrackingId || 'N/A'}
              </span>
              <br />
              <span>
                M.Ref. ID: {paymentDetails?.merchantReferenceId || 'N/A'}
              </span>
            </td>
            <td>
              {paymentDetails?.paymentMethodName || 'N/A'} (
              {paymentDetails?.gatewayChannelName || 'N/A'})
            </td>
            <td className="text-end">
              {formatAmount(paymentDetails?.totalPaid) || 'N/A'}
            </td>
            <td className="text-end">
              {formatAmount(paymentDetails?.refundAmount) || 'N/A'}
            </td>
            <td className="text-end">
              {formatAmount(paymentDetails?.cancellationChargeAmount) || 'N/A'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

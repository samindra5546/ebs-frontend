import { formatAmount } from '../../../../shared/utils/numberFormat';
import { pluralizeText } from '../../../../utilities/pluralizeText';

export function HotelOrderDetails({ orderDetails = {} }) {
  const roomWithLabel =
    orderDetails?.noOfRooms +
    ' ' +
    pluralizeText({
      baseText: 'Room',
      listSize: orderDetails.noOfRooms
    });

  const showEmiFee =
    (orderDetails?.emiFee != null || orderDetails?.emiFee != undefined) &&
    orderDetails?.emiMonth;

  const emiMonthString =
    orderDetails?.emiMonth +
    ' ' +
    pluralizeText({
      baseText: 'month',
      listSize: orderDetails?.emiMonth
    });

  return (
    <div className="table-responsive preview-table">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th className="service-col">Product/Service</th>
            <th>Order summary</th>
            <th className="number-field">
              Amount ({orderDetails?.currencyCode})
            </th>
          </tr>

          <tr>
            <td rowSpan={showEmiFee ? 8 : 7}>{orderDetails?.product}</td>
            <td>Rack rate ({roomWithLabel})</td>
            <td className="number-field">
              {formatAmount(orderDetails?.totalRackRate) || 'N/A'}
            </td>
          </tr>

          <tr className="minus-row">
            <td>
              Hotel offer{' '}
              <span>
                ({Math.ceil(orderDetails?.totalHotelOfferPercentage)}%)
              </span>
            </td>
            <td className="number-field">
              {formatAmount(orderDetails?.totalHotelOfferAmount) || 'N/A'}
            </td>
          </tr>

          <tr>
            <td>Taxes and fees ({roomWithLabel})</td>
            <td className="number-field">
              {formatAmount(orderDetails?.totalTaxesAndFees) || 'N/A'}
            </td>
          </tr>

          <tr>
            <td>Sub Total</td>
            <td className="number-field">
              {formatAmount(orderDetails?.subTotal) || 'N/A'}
            </td>
          </tr>

          <tr className="minus-row">
            <td>
              Hot deals{' '}
              {orderDetails?.couponCode && (
                <span className="coupon">({orderDetails?.couponCode})</span>
              )}
            </td>
            <td className="number-field">
              {formatAmount(orderDetails?.couponDiscountAmount) || 'N/A'}
            </td>
          </tr>

          <tr>
            <td>Convenience Fees</td>
            <td className="number-field">
              {formatAmount(orderDetails?.convenienceFee) || 'N/A'}
            </td>
          </tr>

          {showEmiFee && (
            <tr>
              <td>EMI Fees ({emiMonthString})</td>
              <td className="number-field">
                {orderDetails?.emiFee == 0
                  ? 0
                  : formatAmount(orderDetails?.emiFee)}
              </td>
            </tr>
          )}

          <tr>
            <td className="fw-bold">Grand Total</td>
            <td className="number-field fw-bold">
              {formatAmount(orderDetails?.grandTotal) || 'N/A'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}


export function HotelOrderDetails({ orderDetails = {} }) {
  return (
    <div className="table-responsive preview-table">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Product/Service</th>
            <th>Order summary</th>
            <th>Amount (BDT)</th>
          </tr>

          <tr>
            <td>Hotel</td>
            <td>Rack rate (1 room)</td>
            <td className="number-field">
              {orderDetails?.totalRackRate || 'N/A'}
            </td>
          </tr>

          <tr>
            <td></td>
            <td>
              Hotel offer <span className="hotel-offer-percentage">(64%)</span>
            </td>
            <td className="number-field hotel-offer-amount">
              - {orderDetails?.totalHotelOfferAmount || 'N/A'}
            </td>
          </tr>

          <tr>
            <td></td>
            <td>Taxes and fees (1 room)</td>
            <td className="number-field">
              {orderDetails?.totalTaxesAndFees || 'N/A'}
            </td>
          </tr>

          <tr>
            <td></td>
            <td>Sub Total</td>
            <td className="number-field">{orderDetails?.subTotal || 'N/A'}</td>
          </tr>

          <tr>
            <td></td>
            <td>
              Hot deals <span className="coupon">Ray 100</span>
            </td>
            <td className="number-field coupon-discount-amount">
              - {orderDetails?.subTotal || 'N/A'}
            </td>
          </tr>

          <tr>
            <td></td>
            <td>Convenience Fee</td>
            <td className="number-field">
              {orderDetails?.convenienceFee || 'N/A'}
            </td>
          </tr>

          <tr>
            <td></td>
            <td>Grand Total</td>
            <td className="number-field">
              {orderDetails?.grandTotal || 'N/A'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

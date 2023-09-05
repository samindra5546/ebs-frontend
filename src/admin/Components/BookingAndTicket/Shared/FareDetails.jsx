const FareDetails = ({ ticket = {} }) => {
  return (
    <div className=" table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>SL</th>
            <th>Type</th>
            <th>Base Fare (BDT)</th>
            <th>Tax (BDT)</th>
            <th>AIT/VAT (BDT)</th>
            <th>Person</th>
            <th>Total</th>
          </tr>
          {ticket?.eTicketHistoryFareDetails?.map((fare, index) => {
            return (
              <tr className="" key={index}>
                <td>{index + 1}</td>
                <td>{fare?.type}</td>
                <td>{fare?.baseSellingPrice}</td>
                <td>{fare?.taxSellingPrice}</td>
                <td>{fare?.ait}</td>
                <td>{fare?.count}</td>
                <td>{fare?.totalAmount}</td>
              </tr>
            );
          })}
          <tr className="">
            <td colSpan={5}></td>
            <td className="title">Sub Total</td>
            <td className="title">
              {" "}
              {ticket?.eTicketHistoryFareDetails
                ?.reduce((acc, fare) => acc + fare?.totalAmount, 0)
                ?.toLocaleString("en-IN") ?? 0}
            </td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Travel Insurance</td>
            <td>{ticket?.insuranceAmount?.toLocaleString("en-IN") ?? 0}</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Platform Fees</td>
            <td>{ticket?.platformFees?.toLocaleString("en-IN") ?? 0}</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Gateway Charge</td>
            <td>{ticket?.gatewayCharge?.toLocaleString("en-IN") ?? 0}</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Coupon</td>
            <td>{ticket?.couponAmount?.toLocaleString("en-IN") ?? 0}</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Special Coupon</td>
            <td>{ticket?.specialCouponAmount?.toLocaleString("en-IN") ?? 0}</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td className="title">Grand Total</td>
            <td className="title">
              {ticket?.totalSellingPrice?.toLocaleString("en-IN") ?? 0}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default FareDetails;

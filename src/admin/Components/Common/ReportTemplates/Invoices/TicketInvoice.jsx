import { Table } from "react-bootstrap";
import { FaAvianex } from "react-icons/fa";
import CustomerInfo from "../Components/CustomerInfo";
import HeaderInfo from "../Components/HeaderInfo";
import InvoiceTitleHeader from "../Components/InvoiceTitleHeader";

const TicketInvoice = ({ invoiceData = {} }) => {
  return (
    <div className="py-3 ticket-inv-container px-3">
      <HeaderInfo reportName="Invoice" invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Customer Info" />

      <CustomerInfo invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Fare Details" />

      <div className="mt-3 fare-table-container">
        <div className="row">
          <div className="col-md-4 border-right-dashed top-semicircle-border bottom-semicircle-border">
            <Table borderless>
              <thead>
                <tr>
                  <th>
                    <b>Item:</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    {invoiceData?.routeWithoutSegment
                      ?.split(",")
                      ?.map((item) => (
                        <p key={item} className="fare-left-text">
                          {item}
                        </p>
                      ))}
                  </td>
                </tr>
              </tbody>
              <thead>
                <tr>
                  <th>
                    <b>Airlines:</b> <FaAvianex />
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <p className="fare-left-text">
                      {invoiceData?.platingCarrierName}
                    </p>
                  </td>
                </tr>
              </tbody>
              <thead>
                <tr>
                  <th>
                    <b>Journey Period:</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <p className="fare-left-text">Thu, 13 Jul at 07:15 AM-</p>
                    <p className="fare-left-text">Sat, 29 Jul at 14:25 AM</p>
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
          <div className="col-md-8">
            <Table borderless>
              <thead>
                <tr>
                  <th className="text-center">
                    <b>Type</b>
                  </th>
                  <th className="text-center">
                    <b>Base fare</b>
                  </th>
                  <th className="text-center">
                    <b>Tax</b>
                  </th>
                  <th className="text-center">
                    <b> AIT/VAT</b>
                  </th>
                  <th className="text-center">
                    <b>Person</b>
                  </th>
                  <th className="text-center">
                    <b>Total (৳)</b>
                  </th>
                </tr>
              </thead>

              <tbody>
                {invoiceData?.passengersInfo?.map((passenger) => (
                  <tr key={passenger?.id}>
                    <td className="text-center">{passenger?.type}</td>
                    <td className="text-center">
                      {passenger?.baseSellingPrice ?? 0}
                    </td>
                    <td className="text-center">
                      {passenger?.taxSellingPrice ?? 0}
                    </td>
                    <td className="text-center">{passenger?.ait}</td>
                    <td className="text-center">{passenger?.count}</td>
                    <td className="text-center">
                      {passenger?.baseSellingPrice ?? 0}
                    </td>
                  </tr>
                ))}
                {/*  */}
                <tr>
                  <td colSpan={3}></td>
                  <td className="fare-table-header" colSpan={3}>
                    <div className="d-flex justify-content-between">
                      <p className="m-0">Sub Total</p>
                      <p className="m-0">{invoiceData?.ammount ?? 0}</p>
                    </div>
                  </td>
                </tr>
                {!!invoiceData?.insuranceAmount && (
                  <tr>
                    <td colSpan={3}></td>
                    <td colSpan={3}>
                      <div className="d-flex justify-content-between">
                        <p className="m-0">Travel Insurance</p>
                        <p className="m-0">
                          {invoiceData?.insuranceAmount ?? 0}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
                {!!invoiceData?.platformFees && (
                  <tr>
                    <td colSpan={3}></td>
                    <td colSpan={3}>
                      <div className="d-flex justify-content-between">
                        <p className="m-0">Platform Fees</p>
                        <p className="m-0">{invoiceData?.platformFees ?? 0}</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!!invoiceData?.gatewayCharge && (
                  <tr>
                    <td colSpan={3}></td>
                    <td colSpan={3}>
                      <div className="d-flex justify-content-between">
                        <p className="m-0">Gateway Charge</p>
                        <p className="m-0">{invoiceData?.gatewayCharge ?? 0}</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!!invoiceData?.couponAmount && (
                  <tr>
                    <td colSpan={3}></td>
                    <td colSpan={3}>
                      <div className="d-flex justify-content-between">
                        <p className="m-0">Coupon</p>
                        <p className="m-0">{invoiceData?.couponAmount ?? 0}</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!!invoiceData?.specialCouponAmount && (
                  <tr>
                    <td colSpan={3}></td>
                    <td colSpan={3}>
                      <div className="d-flex justify-content-between">
                        <p className="m-0">Special Coupon</p>
                        <p className="m-0">
                          {invoiceData?.specialCouponAmount ?? 0}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
                <tr>
                  <td colSpan={3}></td>
                  <td className="fare-table-header" colSpan={3}>
                    <div className="d-flex justify-content-between">
                      <p className="m-0">
                        <b>Grand Total</b>
                      </p>
                      <p className="m-0">{invoiceData?.ammount}</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketInvoice;

import { forwardRef } from "react";
import { Table } from "react-bootstrap";
import CustomButton from "../../Components/Reports/CustomButton";
import CustomerInfo from "../../Components/Reports/CustomerInfo";
import HeaderInfo from "../../Components/Reports/HeaderInfo";

const ReissueInvoice = ({ invoiceData = {} }, ref) => {
  return (
    <div className="py-3 ticket-inv-container px-3" ref={ref}>
      <HeaderInfo reportName="Invoice" invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <CustomButton buttonName="Customer Info" />

      <CustomerInfo invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <CustomButton buttonName="Cost Components" />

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
                    <p className="mb-0">Price Adjustment for Reissue</p>
                  </td>
                </tr>
                <tr>
                  <td>
                    <p className="mb-0">Reissue Penalty</p>
                  </td>
                </tr>
                <tr>
                  <td>
                    <p className="mb-0">FirstTrip Service Charge</p>
                  </td>
                </tr>
                <tr>
                  <td>
                    <p className="mb-0">Others Charge</p>
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
          <div className="col-md-8">
            <Table borderless>
              <thead>
                <tr>
                  <th>
                    <b>Item Description</b>
                  </th>
                  <th className="text-end">
                    <b className="th-b-pad-rig">Amount (৳)</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <p className="mb-0">
                      Booking ID &nbsp;&nbsp;&nbsp; {invoiceData?.bookingCode}
                    </p>
                  </td>
                  <td className="text-end td-pad-rig">
                    <p className="mb-0">{invoiceData?.adjustmentPrice}</p>
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-end td-pad-rig">
                    <p className="mb-0">{invoiceData?.airlineCharge}</p>
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-end td-pad-rig">
                    <p className="mb-0">{invoiceData?.serviceCharge}</p>
                  </td>
                </tr>
                <tr>
                  <td>{invoiceData?.remarks}</td>
                  <td className="text-end td-pad-rig">
                    <p className="mb-0">{invoiceData?.otherCharge}</p>
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td className=" fare-table-header">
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

export default forwardRef(ReissueInvoice);

import { Table } from "react-bootstrap";
import CustomerInfo from "../Components/CustomerInfo";
import HeaderInfo from "../Components/HeaderInfo";
import InvoiceTitleHeader from "../Components/InvoiceTitleHeader";

const RefundCreditNote = ({ invoiceData = {} }) => {
  return (
    <div className="py-3 ticket-inv-container px-3">
      <HeaderInfo reportName="Invoice" invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Customer Info" />

      <CustomerInfo invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Cost Components" />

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
                {[
                  "Original Ticket Price",
                  "Refund Penalty",
                  "FirstTrip Service Charge",
                  "Others Charge",
                ].map((item) => (
                  <tr key={item}>
                    <td>
                      <p className="mb-0">{item}</p>
                    </td>
                  </tr>
                ))}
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
                    <p className="mb-0">
                      {invoiceData?.originalTicketPrice?.toLocaleString(
                        "en-IN",
                      ) ?? 0}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-end td-pad-rig">
                    <p className="mb-0">
                      {invoiceData?.airlineCharge?.toLocaleString("en-IN") ?? 0}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-end td-pad-rig">
                    <p className="mb-0">
                      {invoiceData?.serviceCharge?.toLocaleString("en-IN") ?? 0}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td>{invoiceData?.remarks}</td>
                  <td className="text-end td-pad-rig">
                    <p className="mb-0">
                      {invoiceData?.otherCharge?.toLocaleString("en-IN") ?? 0}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td className=" fare-table-header">
                    <div className="d-flex justify-content-between">
                      <p className="m-0">
                        <b>Grand Total</b>
                      </p>
                      <p className="m-0">
                        {invoiceData?.ammount?.toLocaleString("en-IN") ?? 0}
                      </p>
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

export default RefundCreditNote;

import { forwardRef } from "react";
import { FaAvianex } from "react-icons/fa";
import CustomButton from "../../Components/Reports/CustomButton";
import CustomerInfo from "../../Components/Reports/CustomerInfo";
import HeaderInfo from "../../Components/Reports/HeaderInfo";

const TicketInvoice = ({ invoiceData = {} }, ref) => {
  return (
    <div className="py-3 ticket-inv-container px-3" ref={ref}>
      <HeaderInfo reportName="Invoice" invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <CustomButton buttonName="Customer Info" />

      <CustomerInfo invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <CustomButton buttonName="Fare Details" />

      <div className="mt-3 fare-table-container">
        <div className="row">
          <div className="col-md-3 border-right-dashed top-semicircle-border bottom-semicircle-border">
            <p className="fare-left-header">
              <b>Item:</b>
            </p>
            <p className="fare-left-text">Dhaka - Kuala Lumpur,</p>
            <p className="fare-left-text">Kuala Lumpur - Dhaka</p>

            <p className="fare-left-header">
              <b>Airlines:</b> <FaAvianex />
            </p>
            <p className="fare-left-text">Biman Bangladesh Airlines</p>

            <p className="fare-left-header">
              <b>Journey Period:</b>
            </p>
            <p className="fare-left-text">Thu, 13 Jul at 07:15 AM-</p>
            <p className="fare-left-text">Sat, 29 Jul at 14:25 AM</p>
          </div>
          <div className="col-md-9 fare-right-container">
            <table className="table table-sm table-borderless">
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
                <tr>
                  <td className="text-center">Adult</td>
                  <td className="text-center">6,000</td>
                  <td className="text-center">1,100</td>
                  <td className="text-center">0</td>
                  <td className="text-center">1</td>
                  <td className="text-center">7,100</td>
                </tr>
                <tr>
                  <td className="text-center">Child</td>
                  <td className="text-center">4,000</td>
                  <td className="text-center">800</td>
                  <td className="text-center">0</td>
                  <td className="text-center">1</td>
                  <td className="text-center">4,800</td>
                </tr>
              </tbody>
            </table>

            <div className="offset-md-6">
              <div className="d-flex justify-content-between fare-left-header">
                <p className="p-remove-margin">
                  <b>Sub Total</b>
                </p>
                <p className="p-remove-margin p-mr">11,900</p>
              </div>

              <div className="d-flex justify-content-between px-2">
                <p className="p-remove-margin">Travel Insurance</p>
                <p className="p-remove-margin p-mr">20&nbsp;</p>
              </div>

              <div className="d-flex justify-content-between px-2">
                <p className="p-remove-margin">Baggage Protection</p>
                <p className="p-remove-margin p-mr">40&nbsp;</p>
              </div>

              <div className="d-flex justify-content-between px-2">
                <p className="p-remove-margin">Discount</p>
                <p className="p-remove-margin p-mr">0&nbsp;</p>
              </div>

              <div className="d-flex justify-content-between px-2">
                <p className="p-remove-margin">Convenience Charge</p>
                <p className="p-remove-margin p-mr">40&nbsp;</p>
              </div>

              <div className="d-flex justify-content-between fare-left-header">
                <p className="p-remove-margin">
                  <b>Grand Total</b>
                </p>
                <p className="p-remove-margin p-mr">12,000</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default forwardRef(TicketInvoice);

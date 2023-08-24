import React from "react";
import HeaderInfo from "../../Components/Reports/HeaderInfo";
import CustomButton from "../../Components/Reports/CustomButton";
import CustomerInfo from "../../Components/Reports/CustomerInfo";

const ReissueInvoice = () => {
  return (
    <div className="card py-3 ticket-inv-container px-3">
      <HeaderInfo reportName="Invoice" />

      <div className="ticket-dash-line"></div>

      <CustomButton buttonName="Customer Info" />

      <CustomerInfo />

      <div className="ticket-dash-line"></div>

      <CustomButton buttonName="Cost Components" />

      <div className="mt-3 fare-table-container">
        <div className="row">
          <div className="col-md-4 border-right-dashed top-semicircle-border bottom-semicircle-border">
            <p className="fare-left-header">
              <b>Item:</b>
            </p>
            <p className="fare-left-text mt-3">Price Adjustment for Reissue</p>
            <p className="fare-left-text  mt-4">Reissue Penalty</p>
            <p className="fare-left-text  mt-4">FirstTrip Service Charge</p>
          </div>
          <div className="col-md-8 fare-right-container">
            <table className="table table-sm table-borderless">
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
                  <td className="">
                    Booking ID &nbsp;&nbsp;&nbsp; INVFLA2307070068
                  </td>

                  <td className="text-end td-pad-rig">7,100</td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-end td-pad-rig">
                    800
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-end td-pad-rig">
                    100
                  </td>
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
                <p className="p-remove-margin">Travel Insurance </p>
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

export default ReissueInvoice;

import React from "react";
import {
  FaAvianex,
  FaDiceD20,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
} from "react-icons/fa";

const TicketInvoice = () => {
  return (
    <div className="card py-3 ticket-inv-container px-3">
      <div className="row">
        <div className="col-md-4 px-4">
          <img src="/src/images/logo/logo-full.svg" alt="brand-logo" />
          <div className="mt-3 header-left-text">
            <p className="mb-0">
              <b>
                Date
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              </b>{" "}
              Thu, 06 Jul, 2023
            </p>
            <p>
              <b>Invoice ID &nbsp;&nbsp;&nbsp;</b> NVFLA2307070068
            </p>
          </div>
        </div>
        <div className="col-md-4">
          <h2 className="text-center mt-3">Invoice</h2>

          <div className="mt-3  header-left-text">
            <p className="mb-0">
              <b>
                Booking ID
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              </b>{" "}
              FTX12345678912345
            </p>
            <p>
              <b>
                Airline PNR
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; &nbsp;
              </b>{" "}
              4NG43MG
            </p>
          </div>
        </div>
        <div className="col-md-4 header-right-text">
          {" "}
          <p className="fw-bold margin-bottom">
            <FaDiceD20 /> &nbsp;&nbsp;FirstTrip LTD - WC
          </p>
          <p className="fw-bold margin-bottom">
            <FaMapMarkerAlt />
            &nbsp;&nbsp;Sharif Plaza (Level-3), 39 Kemal Ataturk Avenue, Banani,
            Dhaka 1213
          </p>
          <p className="fw-bold margin-bottom">
            <FaPhoneAlt /> 01777707577
          </p>
          <p className="fw-bold margin-bottom">
            <FaEnvelope /> &nbsp;&nbsp;reservation@firsttrip.com
          </p>
        </div>
      </div>

      <div className="ticket-header-container"></div>

      <div className="">
        <button className="info-button">Customer Info</button>
      </div>

      <div className="mt-3 ticket-card-container px-3">
        <table className="table table-sm table-borderless">
          <tbody>
            <tr>
              <td className="border-right-dashed semicircle-border">Name</td>
              <td className="px-5">Mr SAMIN YASER</td>
            </tr>
            <tr>
              <td className="border-right-dashed semicircle-border">Email</td>
              <td className="px-5">amisamin@gmail.com</td>
            </tr>
            <tr>
              <td className="border-right-dashed semicircle-border">Phone</td>
              <td className="px-5">+8801966744173</td>
            </tr>
            <tr>
              <td className="border-right-dashed semicircle-border">
                Payment Method
              </td>
              <td className="px-5">Online</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="ticket-header-container"></div>

      <div className="">
        <button className="info-button">Fare Details</button>
      </div>

      <div className="mt-3 fare-table-container">
        <div className="row">
          <div className="col-md-4 border-right-dashed top-semicircle-border bottom-semicircle-border">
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
          <div className="col-md-8 fare-right-container">
            <table className="table table-sm table-borderless">
              <thead>
                <tr>
                  <th className="">
                    <b>Type</b>
                  </th>
                  <th>
                    <b>Base fare</b>
                  </th>
                  <th>
                    <b>Tax</b>
                  </th>
                  <th>
                    <b> AIT/VAT</b>
                  </th>
                  <th>
                    <b>Person</b>
                  </th>
                  <th>
                    <b>Total (৳)</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="">Adult</td>
                  <td>6,000</td>
                  <td>1,100</td>
                  <td>0</td>
                  <td>1</td>
                  <td>7,100</td>
                </tr>
                <tr>
                  <td className="">Child</td>
                  <td>4,000</td>
                  <td>800</td>
                  <td>0</td>
                  <td>1</td>
                  <td>4,800</td>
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

export default TicketInvoice;
